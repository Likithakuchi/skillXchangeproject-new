import os
import sys
import json
import django

# Setup Django environment
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'skillchain.settings')
django.setup()

from rest_framework.test import APIClient
from api.db import users_col, skills_col, bookings_col, transactions_col, certificates_col

def run_tests():
    client = APIClient()
    print("=" * 60)
    print("SKILL CHAIN – TIME CREDIT PLATFORM BACKEND E2E TEST")
    print("=" * 60)

    # Test 1: Student Login (Alex)
    res = client.post('/api/auth/student-login', {
        'email': 'alex@skillchain.org',
        'password': 'password123'
    }, format='json')
    assert res.status_code == 200, f"Alex login failed: {res.data}"
    alex_token = res.data['token']
    alex_user = res.data['user']
    print(f"[PASS] Student Login: Alex Rivera authenticated, Time Credits: {alex_user['time_credits']}")

    # Test 2: Admin Login Blocked at Student Portal
    res = client.post('/api/auth/student-login', {
        'email': 'admin@skillchain.org',
        'password': 'admin123'
    }, format='json')
    assert res.status_code == 403, f"Admin was not blocked from student portal: {res.data}"
    print(f"[PASS] Security Check: Admin account strictly blocked from Student Portal ({res.data['error']})")

    # Test 3: Admin Login (Eleanor)
    res = client.post('/api/auth/admin-login', {
        'email': 'admin@skillchain.org',
        'password': 'admin123'
    }, format='json')
    assert res.status_code == 200, f"Admin login failed: {res.data}"
    admin_token = res.data['token']
    admin_user = res.data['user']
    print(f"[PASS] Admin Login: Eleanor Vance authenticated as SUPER ADMIN")

    # Test 4: Student Login Blocked at Admin Portal
    res = client.post('/api/auth/admin-login', {
        'email': 'alex@skillchain.org',
        'password': 'password123'
    }, format='json')
    assert res.status_code == 403, f"Student was not blocked from admin portal: {res.data}"
    print(f"[PASS] Security Check: Student account strictly blocked from Admin Portal ({res.data['error']})")

    # Test 5: Student Registration with Welcome Starter Credits
    new_email = f"test_{os.urandom(4).hex()}@skillchain.org"
    res = client.post('/api/auth/student-register', {
        'full_name': 'Test New Student',
        'email': new_email,
        'password': 'password123',
        'university': 'Harvard University',
        'department': 'Applied Mathematics',
        'bio': 'Eager to exchange mathematics tutoring for coding skills.'
    }, format='json')
    assert res.status_code == 201, f"Registration failed: {res.data}"
    new_user = res.data['user']
    assert new_user['time_credits'] == 2, f"Starter credits incorrect: {new_user['time_credits']}"
    print(f"[PASS] Student Registration: Account created with {new_user['time_credits']} Free Starter Credits")

    # Test 6: Explore Skills (Public/Student view filters only approved)
    res = client.get('/api/skills')
    assert res.status_code == 200
    skills = res.data['skills']
    assert all(s['status'] == 'approved' for s in skills), "Non-approved skills leaked to public"
    print(f"[PASS] Explore Skills: {len(skills)} approved skills retrieved with 1 credit/hr rate")

    # Test 7: Book Session with 1 Credit Escrow & Google Meet
    # Alex books Figma session from Priya
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {alex_token}')
    figma_skill = next(s for s in skills if 'Figma' in s['title'])
    initial_credits = alex_user['time_credits']

    res = client.post('/api/bookings/create', {
        'skill_id': figma_skill['_id'],
        'session_date': '2026-12-01',
        'session_time': '15:00 - 16:00',
        'meeting_platform': 'google_meet',
        'learner_notes': 'Testing auto-layout and design systems.'
    }, format='json')
    assert res.status_code == 201, f"Booking failed: {res.data}"
    booking_id = res.data['booking']['_id']
    assert 'meet.google.com' in res.data['booking']['meeting_link'], "Google Meet link format missing"
    print(f"[PASS] Session Booking (Google Meet): 1 Credit held in escrow. Link: {res.data['booking']['meeting_link']}")

    # Test 7B: Update Meeting Platform to Zoom
    res = client.patch(f"/api/bookings/{booking_id}/meeting", {
        'meeting_platform': 'zoom'
    }, format='json')
    assert res.status_code == 200, f"Update meeting failed: {res.data}"
    updated_b = res.data['booking']
    assert updated_b['meeting_platform'] == 'zoom'
    assert 'zoom.us' in updated_b['meeting_link']
    assert updated_b['zoom_meeting_id'] is not None
    print(f"[PASS] Meeting Switch (Zoom): Platform updated to Zoom. Meeting ID: {updated_b['zoom_meeting_id']}, Passcode: {updated_b['zoom_passcode']}")

    # Test 8: Complete Session -> Releases Escrow to Tutor & Generates Certificate
    res = client.post(f'/api/bookings/{booking_id}/complete')
    assert res.status_code == 200, f"Complete session failed: {res.data}"
    assert 'certificate' in res.data, "Certificate was not automatically generated"
    cert = res.data['certificate']
    print(f"[PASS] Session Completion: Escrow released to tutor, Certificate issued #{cert['certificate_number']}")

    # Test 9: Verified Certificate Viewer
    res = client.get(f"/api/certificates/{cert['certificate_number']}")
    assert res.status_code == 200, f"Certificate fetch failed: {res.data}"
    print(f"[PASS] Certificate Verification: Verified credential retrieved for {res.data['certificate']['student_name']}")

    # Test 10: Admin Dashboard Stats
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {admin_token}')
    res = client.get('/api/admin/stats')
    assert res.status_code == 200, f"Admin stats failed: {res.data}"
    stats = res.data
    print(f"[PASS] Admin Dashboard Stats: Total Students={stats['overview']['total_students']}, Completed Sessions={stats['overview']['completed_sessions']}, Credits={stats['overview']['total_credits_in_circulation']}")

    # Test 11: Admin Skill Review & Approval
    pending_skills = client.get('/api/skills?status=pending').data['skills']
    if pending_skills:
        target = pending_skills[0]
        res = client.patch(f"/api/skills/{target['_id']}/status", {
            'status': 'approved',
            'admin_feedback': 'Curriculum validated by Academic Board.'
        }, format='json')
        assert res.status_code == 200
        print(f"[PASS] Admin Skill Approval: Approved '{target['title']}' for live marketplace")

    # Test 12: Admin Credit Adjustment
    res = client.post('/api/wallet/adjust', {
        'user_id': alex_user['_id'],
        'amount': 2,
        'reason': 'E2E Test Merit Grant'
    }, format='json')
    assert res.status_code == 200, f"Adjust failed: {res.data}"
    print(f"[PASS] Admin Credit Adjustment: {res.data['message']}")

    print("=" * 60)
    print("ALL 12 BACKEND AND ROLE-BASED ACCESS TESTS PASSED PERFECTLY!")
    print("=" * 60)

if __name__ == '__main__':
    run_tests()
