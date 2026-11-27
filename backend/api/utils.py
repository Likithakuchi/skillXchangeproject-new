import os
import jwt
import hashlib
import datetime
from functools import wraps
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings
from .db import users_col

JWT_SECRET = getattr(settings, 'JWT_SECRET', 'skillchain-jwt-secret-key-2026-teal-navy')
JWT_EXPIRATION_HOURS = getattr(settings, 'JWT_EXPIRATION_HOURS', 72)


def hash_password(password: str) -> str:
    salt = "skillchain_salt_2026"
    return hashlib.sha256(f"{salt}_{password}".encode('utf-8')).hexdigest()


def check_password(password: str, hashed: str) -> bool:
    return hash_password(password) == hashed


def generate_jwt(user_dict: dict) -> str:
    payload = {
        'user_id': str(user_dict.get('_id')),
        'email': user_dict.get('email'),
        'role': user_dict.get('role', 'student'),
        'full_name': user_dict.get('full_name', ''),
        'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=JWT_EXPIRATION_HOURS),
        'iat': datetime.datetime.utcnow()
    }
    return jwt.encode(payload, JWT_SECRET, algorithm='HS256')


def decode_jwt(token: str):
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
    except (jwt.ExpiredSignatureError, jwt.InvalidTokenError):
        return None


def serialize_doc(doc, hide_password=True):
    if not doc:
        return None
    res = dict(doc)
    if '_id' in res:
        res['id'] = str(res['_id'])
        res['_id'] = str(res['_id'])
    if hide_password and 'password_hash' in res:
        del res['password_hash']
    return res


def serialize_docs(docs, hide_password=True):
    return [serialize_doc(d, hide_password) for d in docs]


def get_authenticated_user(request):
    auth_header = request.headers.get('Authorization', '')
    if not auth_header or not auth_header.startswith('Bearer '):
        return None
    token = auth_header.split(' ')[1]
    payload = decode_jwt(token)
    if not payload:
        return None
    user = users_col.find_one({'_id': payload.get('user_id')})
    return user


def login_required(view_func):
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        user = get_authenticated_user(request)
        if not user:
            return Response({'error': 'Authentication required. Please log in.'}, status=status.HTTP_401_UNAUTHORIZED)
        if user.get('status') == 'suspended':
            return Response({'error': 'Your account has been suspended by an administrator.'}, status=status.HTTP_403_FORBIDDEN)
        request.user_obj = user
        return view_func(request, *args, **kwargs)
    return wrapper


def student_required(view_func):
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        user = get_authenticated_user(request)
        if not user:
            return Response({'error': 'Authentication required. Please log in as a student.'}, status=status.HTTP_401_UNAUTHORIZED)
        if user.get('role') != 'student':
            return Response({'error': 'Access denied. Student account required.'}, status=status.HTTP_403_FORBIDDEN)
        if user.get('status') == 'suspended':
            return Response({'error': 'Your student account has been suspended.'}, status=status.HTTP_403_FORBIDDEN)
        request.user_obj = user
        return view_func(request, *args, **kwargs)
    return wrapper


def admin_required(view_func):
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        user = get_authenticated_user(request)
        if not user:
            return Response({'error': 'Admin authentication required.'}, status=status.HTTP_401_UNAUTHORIZED)
        if user.get('role') != 'admin':
            return Response({'error': 'Forbidden. Administrator privileges required.'}, status=status.HTTP_403_FORBIDDEN)
        request.user_obj = user
        return view_func(request, *args, **kwargs)
    return wrapper
