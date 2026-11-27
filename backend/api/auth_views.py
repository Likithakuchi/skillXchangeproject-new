import uuid
import datetime
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .db import users_col, transactions_col, settings_col
from .utils import (
    hash_password, check_password, generate_jwt,
    serialize_doc, login_required
)


@api_view(['POST'])
def student_register(request):
    data = request.data
    full_name = data.get('full_name', '').strip()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    university = data.get('university', '').strip()
    department = data.get('department', '').strip()
    bio = data.get('bio', '').strip()
    skills_learning = data.get('skills_learning', [])

    if not full_name or not email or not password:
        return Response({'error': 'Name, email, and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

    if len(password) < 6:
        return Response({'error': 'Password must be at least 6 characters long.'}, status=status.HTTP_400_BAD_REQUEST)

    # Check existing
    existing = users_col.find_one({'email': email})
    if existing:
        return Response({'error': 'An account with this email address already exists.'}, status=status.HTTP_400_BAD_REQUEST)

    # Default starter credits
    plat_settings = settings_col.find_one({'_id': 'default_settings'}) or {}
    starter_credits = plat_settings.get('starter_credits', 2)

    user_id = f"student_{uuid.uuid4().hex[:12]}"
    now = datetime.datetime.utcnow().isoformat()

    new_user = {
        '_id': user_id,
        'full_name': full_name,
        'email': email,
        'password_hash': hash_password(password),
        'role': 'student',
        'status': 'active',
        'time_credits': starter_credits,
        'teaching_hours': 0,
        'learning_hours': 0,
        'university': university or "Global Learner",
        'department': department or "Independent Studies",
        'bio': bio or "Passionate about learning and sharing knowledge on Skill Chain.",
        'avatar': data.get('avatar') or "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        'skills_learning': skills_learning,
        'rating': 5.0,
        'reviews_count': 0,
        'created_at': now,
        'updated_at': now
    }

    users_col.insert_one(new_user)

    # Record welcome transaction
    if starter_credits > 0:
        transactions_col.insert_one({
            '_id': f"tx_{uuid.uuid4().hex[:12]}",
            'user_id': user_id,
            'type': 'welcome_bonus',
            'amount': starter_credits,
            'balance_after': starter_credits,
            'description': f'Welcome bonus: {starter_credits} Starter Time Credits to begin learning immediately!',
            'created_at': now
        })

    token = generate_jwt(new_user)
    return Response({
        'message': 'Registration successful! Welcome to Skill Chain.',
        'token': token,
        'user': serialize_doc(new_user)
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
def student_login(request):
    data = request.data
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not email or not password:
        return Response({'error': 'Email and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

    user = users_col.find_one({'email': email})
    if not user:
        return Response({'error': 'Invalid credentials. No student account found with this email.'}, status=status.HTTP_401_UNAUTHORIZED)

    if user.get('role') != 'student':
        return Response({'error': 'This portal is for students only. Please use the Admin Portal to sign in.'}, status=status.HTTP_403_FORBIDDEN)

    if not check_password(password, user.get('password_hash', '')):
        return Response({'error': 'Invalid email or password.'}, status=status.HTTP_401_UNAUTHORIZED)

    if user.get('status') == 'suspended':
        return Response({'error': 'Your account has been suspended. Please contact support.'}, status=status.HTTP_403_FORBIDDEN)

    token = generate_jwt(user)
    return Response({
        'message': 'Login successful.',
        'token': token,
        'user': serialize_doc(user)
    })


@api_view(['POST'])
def admin_login(request):
    data = request.data
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not email or not password:
        return Response({'error': 'Admin email and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

    user = users_col.find_one({'email': email})
    if not user:
        return Response({'error': 'Invalid administrator credentials.'}, status=status.HTTP_401_UNAUTHORIZED)

    if user.get('role') != 'admin':
        return Response({'error': 'Access Denied. This account does not possess administrator privileges.'}, status=status.HTTP_403_FORBIDDEN)

    if not check_password(password, user.get('password_hash', '')):
        return Response({'error': 'Invalid admin credentials.'}, status=status.HTTP_401_UNAUTHORIZED)

    token = generate_jwt(user)
    return Response({
        'message': 'Admin authenticated successfully.',
        'token': token,
        'user': serialize_doc(user)
    })


@api_view(['GET'])
@login_required
def get_current_user(request):
    user = request.user_obj
    # Refresh live document
    fresh_user = users_col.find_one({'_id': user.get('_id')})
    return Response({'user': serialize_doc(fresh_user)})


@api_view(['PUT'])
@login_required
def update_profile(request):
    user = request.user_obj
    data = request.data
    allowed_fields = ['full_name', 'bio', 'university', 'department', 'avatar', 'skills_learning']
    update_data = {}
    for f in allowed_fields:
        if f in data:
            update_data[f] = data[f]

    if update_data:
        users_col.update_one({'_id': user.get('_id')}, {'$set': update_data})

    fresh_user = users_col.find_one({'_id': user.get('_id')})
    return Response({
        'message': 'Profile updated successfully.',
        'user': serialize_doc(fresh_user)
    })


@api_view(['PUT'])
@login_required
def change_password(request):
    user = request.user_obj
    current_password = request.data.get('current_password', '')
    new_password = request.data.get('new_password', '')

    if not check_password(current_password, user.get('password_hash', '')):
        return Response({'error': 'Current password does not match.'}, status=status.HTTP_400_BAD_REQUEST)

    if len(new_password) < 6:
        return Response({'error': 'New password must be at least 6 characters.'}, status=status.HTTP_400_BAD_REQUEST)

    users_col.update_one(
        {'_id': user.get('_id')},
        {'$set': {'password_hash': hash_password(new_password)}}
    )
    return Response({'message': 'Password changed successfully.'})
