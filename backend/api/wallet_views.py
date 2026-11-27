import uuid
import datetime
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .db import users_col, transactions_col
from .utils import (
    serialize_doc, serialize_docs, login_required,
    admin_required
)


@api_view(['GET'])
@login_required
def get_wallet(request):
    user = request.user_obj
    user_id = user.get('_id')
    fresh_user = users_col.find_one({'_id': user_id})

    # Fetch user transactions
    txs = transactions_col.find({'user_id': user_id}, sort=[('created_at', -1)])

    # Calculate metrics
    total_earned = sum(t.get('amount', 0) for t in txs if t.get('amount', 0) > 0)
    total_spent = abs(sum(t.get('amount', 0) for t in txs if t.get('amount', 0) < 0))

    return Response({
        'current_balance': fresh_user.get('time_credits', 0),
        'teaching_hours': fresh_user.get('teaching_hours', 0),
        'learning_hours': fresh_user.get('learning_hours', 0),
        'total_earned_credits': total_earned,
        'total_spent_credits': total_spent,
        'transactions': serialize_docs(txs)
    })


@api_view(['POST'])
@admin_required
def admin_adjust_credits(request):
    data = request.data
    user_id = data.get('user_id')
    amount = int(data.get('amount', 0))
    reason = data.get('reason', '').strip()

    if not user_id or amount == 0:
        return Response({'error': 'Target student user_id and non-zero amount are required.'}, status=status.HTTP_400_BAD_REQUEST)

    target_user = users_col.find_one({'_id': user_id})
    if not target_user:
        return Response({'error': 'Target student not found.'}, status=status.HTTP_404_NOT_FOUND)

    now = datetime.datetime.utcnow().isoformat()
    current_credits = target_user.get('time_credits', 0)
    new_balance = max(0, current_credits + amount)

    users_col.update_one({'_id': user_id}, {'$set': {'time_credits': new_balance}})

    # Record adjustment transaction
    tx_type = 'admin_grant' if amount > 0 else 'admin_deduction'
    tx_id = f"tx_{uuid.uuid4().hex[:12]}"
    transactions_col.insert_one({
        '_id': tx_id,
        'user_id': user_id,
        'type': tx_type,
        'amount': amount,
        'balance_after': new_balance,
        'description': f"Admin Adjustment: {reason or 'Manual platform credit balance modification'}",
        'created_at': now
    })

    return Response({
        'message': f"Successfully updated student credits. New balance: {new_balance} credits.",
        'user_id': user_id,
        'previous_balance': current_credits,
        'new_balance': new_balance
    })
