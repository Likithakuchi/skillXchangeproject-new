import uuid
import datetime
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .db import messages_col, users_col
from .utils import (
    serialize_doc, serialize_docs, login_required
)


@api_view(['GET'])
@login_required
def get_conversations(request):
    user = request.user_obj
    user_id = user.get('_id')

    # Find all messages involving this user
    all_msgs = messages_col.find(
        {'$or': [{'sender_id': user_id}, {'receiver_id': user_id}]},
        sort=[('created_at', -1)]
    )

    conversations_map = {}
    for m in all_msgs:
        other_id = m.get('receiver_id') if m.get('sender_id') == user_id else m.get('sender_id')
        if other_id not in conversations_map:
            other_user = users_col.find_one({'_id': other_id})
            conversations_map[other_id] = {
                'contact_id': other_id,
                'contact_name': other_user.get('full_name') if other_user else 'Platform User',
                'contact_avatar': other_user.get('avatar') if other_user else '',
                'contact_university': other_user.get('university') if other_user else '',
                'last_message': m.get('message'),
                'last_message_time': m.get('created_at'),
                'unread_count': 0
            }
        if m.get('receiver_id') == user_id and not m.get('read', False):
            conversations_map[other_id]['unread_count'] += 1

    return Response({'conversations': list(conversations_map.values())})


@api_view(['GET'])
@login_required
def get_messages(request, contact_id):
    user = request.user_obj
    user_id = user.get('_id')

    # Get conversation history between user and contact_id
    chat = messages_col.find(
        {
            '$or': [
                {'sender_id': user_id, 'receiver_id': contact_id},
                {'sender_id': contact_id, 'receiver_id': user_id}
            ]
        },
        sort=[('created_at', 1)]
    )

    # Mark incoming unread messages as read
    for m in chat:
        if m.get('receiver_id') == user_id and not m.get('read', False):
            messages_col.update_one({'_id': m.get('_id')}, {'$set': {'read': True}})

    contact_user = users_col.find_one({'_id': contact_id})

    return Response({
        'contact': serialize_doc(contact_user),
        'messages': serialize_docs(chat)
    })


@api_view(['POST'])
@login_required
def send_message(request):
    user = request.user_obj
    user_id = user.get('_id')
    data = request.data

    receiver_id = data.get('receiver_id')
    message_text = data.get('message', '').strip()

    if not receiver_id or not message_text:
        return Response({'error': 'Receiver ID and message content are required.'}, status=status.HTTP_400_BAD_REQUEST)

    receiver = users_col.find_one({'_id': receiver_id})
    if not receiver:
        return Response({'error': 'Recipient user not found.'}, status=status.HTTP_404_NOT_FOUND)

    now = datetime.datetime.utcnow().isoformat()
    msg_id = f"msg_{uuid.uuid4().hex[:12]}"

    new_msg = {
        '_id': msg_id,
        'sender_id': user_id,
        'sender_name': user.get('full_name'),
        'receiver_id': receiver_id,
        'receiver_name': receiver.get('full_name'),
        'message': message_text,
        'read': False,
        'created_at': now
    }

    messages_col.insert_one(new_msg)
    return Response({'message': 'Sent', 'data': serialize_doc(new_msg)}, status=status.HTTP_201_CREATED)
