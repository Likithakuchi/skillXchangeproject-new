import uuid
import datetime
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .db import skills_col, users_col, reviews_col, settings_col
from .utils import (
    serialize_doc, serialize_docs, login_required,
    student_required, admin_required, get_authenticated_user
)


@api_view(['GET'])
def list_skills(request):
    user = get_authenticated_user(request)
    search = request.GET.get('search', '').strip()
    category = request.GET.get('category', '').strip()
    level = request.GET.get('level', '').strip()
    tutor_id = request.GET.get('tutor_id', '').strip()
    status_filter = request.GET.get('status', '').strip()

    query = {}

    # Role-based visibility:
    # If tutor_id is requested and matches current user, allow seeing their pending/rejected skills.
    # If user is admin, allow seeing any status.
    # Otherwise, default to status: "approved"
    is_admin = user and user.get('role') == 'admin'
    is_own_tutor = user and tutor_id and user.get('_id') == tutor_id

    if is_admin or is_own_tutor:
        if status_filter:
            query['status'] = status_filter
    else:
        query['status'] = 'approved'

    if category and category != 'All':
        query['category'] = category

    if level and level != 'All':
        query['level'] = level

    if tutor_id:
        query['tutor_id'] = tutor_id

    if search:
        query['$or'] = [
            {'title': {'$regex': search}},
            {'description': {'$regex': search}},
            {'tutor_name': {'$regex': search}},
            {'category': {'$regex': search}}
        ]

    skills = skills_col.find(query, sort=[('created_at', -1)])
    return Response({'skills': serialize_docs(skills)})


@api_view(['GET'])
def get_skill_details(request, skill_id):
    skill = skills_col.find_one({'_id': skill_id})
    if not skill:
        return Response({'error': 'Skill not found.'}, status=status.HTTP_404_NOT_FOUND)

    # Get tutor info
    tutor = users_col.find_one({'_id': skill.get('tutor_id')})
    # Get reviews for this skill
    skill_reviews = reviews_col.find({'skill_id': skill_id}, sort=[('created_at', -1)])

    response_data = serialize_doc(skill)
    response_data['tutor'] = serialize_doc(tutor)
    response_data['reviews'] = serialize_docs(skill_reviews)

    return Response({'skill': response_data})


@api_view(['POST'])
@student_required
def create_skill(request):
    user = request.user_obj
    data = request.data

    title = data.get('title', '').strip()
    category = data.get('category', '').strip()
    description = data.get('description', '').strip()

    if not title or not category or not description:
        return Response({'error': 'Title, category, and description are required.'}, status=status.HTTP_400_BAD_REQUEST)

    # Determine status
    plat_settings = settings_col.find_one({'_id': 'default_settings'}) or {}
    auto_approve = plat_settings.get('auto_approve_skills', False)
    initial_status = 'approved' if auto_approve else 'pending'

    skill_id = f"skill_{uuid.uuid4().hex[:12]}"
    now = datetime.datetime.utcnow().isoformat()

    new_skill = {
        '_id': skill_id,
        'title': title,
        'category': category,
        'tutor_id': user.get('_id'),
        'tutor_name': user.get('full_name'),
        'tutor_avatar': user.get('avatar'),
        'tutor_university': user.get('university', ''),
        'level': data.get('level', 'All Levels'),
        'duration_hours': 1,
        'credit_cost': 1,  # 1 credit = 1 teaching hour
        'description': description,
        'prerequisites': data.get('prerequisites', 'None'),
        'syllabus': data.get('syllabus') if isinstance(data.get('syllabus'), list) else [
            s.strip() for s in str(data.get('syllabus', '')).split('\n') if s.strip()
        ],
        'availability': data.get('availability') if isinstance(data.get('availability'), list) else [
            a.strip() for a in str(data.get('availability', '')).split('\n') if a.strip()
        ],
        'status': initial_status,
        'rating': 5.0,
        'students_taught': 0,
        'created_at': now,
        'updated_at': now
    }

    skills_col.insert_one(new_skill)
    return Response({
        'message': 'Skill created successfully! ' + ('It is now live.' if initial_status == 'approved' else 'It has been submitted for Admin approval.'),
        'skill': serialize_doc(new_skill)
    }, status=status.HTTP_201_CREATED)


@api_view(['PUT'])
@login_required
def update_skill(request, skill_id):
    user = request.user_obj
    skill = skills_col.find_one({'_id': skill_id})
    if not skill:
        return Response({'error': 'Skill not found.'}, status=status.HTTP_404_NOT_FOUND)

    # Only owner or admin can update
    if user.get('role') != 'admin' and skill.get('tutor_id') != user.get('_id'):
        return Response({'error': 'Unauthorized to modify this skill.'}, status=status.HTTP_403_FORBIDDEN)

    data = request.data
    allowed = ['title', 'category', 'description', 'level', 'prerequisites', 'syllabus', 'availability']
    update_data = {}
    for f in allowed:
        if f in data:
            if f in ['syllabus', 'availability'] and isinstance(data[f], str):
                update_data[f] = [x.strip() for x in data[f].split('\n') if x.strip()]
            else:
                update_data[f] = data[f]

    if update_data:
        skills_col.update_one({'_id': skill_id}, {'$set': update_data})

    fresh = skills_col.find_one({'_id': skill_id})
    return Response({
        'message': 'Skill updated successfully.',
        'skill': serialize_doc(fresh)
    })


@api_view(['DELETE'])
@login_required
def delete_skill(request, skill_id):
    user = request.user_obj
    skill = skills_col.find_one({'_id': skill_id})
    if not skill:
        return Response({'error': 'Skill not found.'}, status=status.HTTP_404_NOT_FOUND)

    if user.get('role') != 'admin' and skill.get('tutor_id') != user.get('_id'):
        return Response({'error': 'Unauthorized to delete this skill.'}, status=status.HTTP_403_FORBIDDEN)

    skills_col.delete_one({'_id': skill_id})
    return Response({'message': 'Skill removed successfully.'})


@api_view(['PATCH'])
@admin_required
def admin_set_skill_status(request, skill_id):
    status_choice = request.data.get('status', '').lower()
    feedback = request.data.get('admin_feedback', '').strip()

    if status_choice not in ['approved', 'rejected', 'pending']:
        return Response({'error': 'Invalid status. Choose approved, rejected, or pending.'}, status=status.HTTP_400_BAD_REQUEST)

    skill = skills_col.find_one({'_id': skill_id})
    if not skill:
        return Response({'error': 'Skill not found.'}, status=status.HTTP_404_NOT_FOUND)

    update_fields = {'status': status_choice}
    if feedback:
        update_fields['admin_feedback'] = feedback

    skills_col.update_one({'_id': skill_id}, {'$set': update_fields})
    fresh = skills_col.find_one({'_id': skill_id})

    return Response({
        'message': f"Skill has been marked as {status_choice}.",
        'skill': serialize_doc(fresh)
    })


@api_view(['GET'])
def get_categories(request):
    all_skills = skills_col.find({'status': 'approved'})
    categories_map = {}
    for s in all_skills:
        cat = s.get('category', 'General')
        categories_map[cat] = categories_map.get(cat, 0) + 1

    cats_list = [{'name': k, 'count': v} for k, v in sorted(categories_map.items())]
    return Response({'categories': cats_list})
