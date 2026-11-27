import datetime
from .db import (
    users_col, skills_col, bookings_col, transactions_col,
    messages_col, certificates_col, reviews_col, settings_col
)
from .utils import hash_password

def seed_database_if_empty(force=False):
    existing_users = users_col.count_documents({})
    if existing_users > 0 and not force:
        return {"status": "already_seeded", "users_count": existing_users}

    # Clear existing if force
    if force:
        for col in [users_col, skills_col, bookings_col, transactions_col, messages_col, certificates_col, reviews_col, settings_col]:
            # Delete all
            all_docs = col.find({})
            for d in all_docs:
                col.delete_one({"_id": d["_id"]})

    now = datetime.datetime.utcnow().isoformat()
    yesterday = (datetime.datetime.utcnow() - datetime.timedelta(days=1)).isoformat()
    two_days_ago = (datetime.datetime.utcnow() - datetime.timedelta(days=2)).isoformat()
    three_days_ago = (datetime.datetime.utcnow() - datetime.timedelta(days=3)).isoformat()
    four_days_ago = (datetime.datetime.utcnow() - datetime.timedelta(days=4)).isoformat()
    five_days_ago = (datetime.datetime.utcnow() - datetime.timedelta(days=5)).isoformat()

    # 1. Platform Settings
    settings_col.insert_one({
        "_id": "default_settings",
        "platform_name": "Skill Chain",
        "tagline": "Teach One Hour. Earn One Credit. Learn Any Skill.",
        "starter_credits": 2,
        "auto_approve_skills": False,
        "credit_per_hour": 1,
        "support_email": "support@skillchain.org",
        "updated_at": now
    })

    # 2. Admin User
    admin_id = "admin_001"
    users_col.insert_one({
        "_id": admin_id,
        "full_name": "Eleanor Vance",
        "email": "admin@skillchain.org",
        "password_hash": hash_password("admin123"),
        "role": "admin",
        "status": "active",
        "avatar": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
        "title": "Platform Administrator",
        "bio": "Managing platform integrity, reviewing skill quality, and coordinating community learning standards.",
        "created_at": five_days_ago,
        "updated_at": now
    })

    # 3. Sample Students
    students_data = [
        {
            "_id": "student_alex",
            "full_name": "Alex Rivera",
            "email": "alex@skillchain.org",
            "password_hash": hash_password("password123"),
            "role": "student",
            "status": "active",
            "time_credits": 4,
            "teaching_hours": 3,
            "learning_hours": 1,
            "university": "Stanford University",
            "department": "Computer Science",
            "bio": "Passionate full-stack developer who loves teaching modern web stacks and learning foreign languages and design.",
            "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
            "skills_learning": ["UI/UX Design", "Spanish", "Public Speaking"],
            "rating": 4.9,
            "reviews_count": 8,
            "created_at": five_days_ago,
        },
        {
            "_id": "student_priya",
            "full_name": "Priya Sharma",
            "email": "priya@skillchain.org",
            "password_hash": hash_password("password123"),
            "role": "student",
            "status": "active",
            "time_credits": 3,
            "teaching_hours": 4,
            "learning_hours": 3,
            "university": "UC Berkeley",
            "department": "Design & Human Centered Interaction",
            "bio": "Product designer crafting clean digital experiences. Teaching Figma and visual systems; currently learning Python.",
            "avatar": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
            "skills_learning": ["Python Programming", "Machine Learning", "Financial Literacy"],
            "rating": 5.0,
            "reviews_count": 12,
            "created_at": five_days_ago,
        },
        {
            "_id": "student_marcus",
            "full_name": "Marcus Chen",
            "email": "marcus@skillchain.org",
            "password_hash": hash_password("password123"),
            "role": "student",
            "status": "active",
            "time_credits": 5,
            "teaching_hours": 5,
            "learning_hours": 2,
            "university": "MIT",
            "department": "Artificial Intelligence Lab",
            "bio": "AI researcher specializing in practical machine learning, neural networks, and algorithms. Eager to pick up photography.",
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
            "skills_learning": ["Digital Photography", "Creative Writing", "Spanish"],
            "rating": 4.85,
            "reviews_count": 15,
            "created_at": five_days_ago,
        },
        {
            "_id": "student_sophia",
            "full_name": "Sophia Taylor",
            "email": "sophia@skillchain.org",
            "password_hash": hash_password("password123"),
            "role": "student",
            "status": "active",
            "time_credits": 2,
            "teaching_hours": 2,
            "learning_hours": 2,
            "university": "Columbia University",
            "department": "Modern Languages & Linguistics",
            "bio": "Bilingual language coach specializing in Spanish conversation, accent reduction, and immersive language practice.",
            "avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
            "skills_learning": ["React Development", "Budgeting & Personal Finance"],
            "rating": 4.95,
            "reviews_count": 9,
            "created_at": five_days_ago,
        },
        {
            "_id": "student_david",
            "full_name": "David Kim",
            "email": "david@skillchain.org",
            "password_hash": hash_password("password123"),
            "role": "student",
            "status": "active",
            "time_credits": 3,
            "teaching_hours": 3,
            "learning_hours": 2,
            "university": "NYU Stern",
            "department": "Finance & Communications",
            "bio": "Former debate champion & financial analyst helping students master public speaking, pitch decks, and smart budgeting.",
            "avatar": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
            "skills_learning": ["Data Science", "UI Design"],
            "rating": 4.9,
            "reviews_count": 10,
            "created_at": five_days_ago,
        }
    ]

    for student in students_data:
        users_col.insert_one(student)

    # 4. Skills
    skills_data = [
        {
            "_id": "skill_react_web",
            "title": "Full-Stack Web Development with React & Node",
            "category": "Technology",
            "tutor_id": "student_alex",
            "tutor_name": "Alex Rivera",
            "tutor_avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
            "tutor_university": "Stanford University",
            "level": "Intermediate",
            "duration_hours": 1,
            "credit_cost": 1,
            "description": "Learn component architecture, hooks, state management, REST API integration, and deployment with clean hands-on coding.",
            "prerequisites": "Basic understanding of HTML, CSS and JavaScript.",
            "syllabus": [
                "React 18 fundamentals & component lifecycle",
                "State management with useState and useContext",
                "Connecting React with backend REST APIs",
                "Building and deploying a portfolio project"
            ],
            "availability": ["Monday 4-6 PM", "Wednesday 5-7 PM", "Saturday 10 AM-1 PM"],
            "status": "approved",
            "rating": 4.9,
            "students_taught": 14,
            "created_at": five_days_ago,
        },
        {
            "_id": "skill_figma_design",
            "title": "Modern UI/UX Design & Prototyping in Figma",
            "category": "Design",
            "tutor_id": "student_priya",
            "tutor_name": "Priya Sharma",
            "tutor_avatar": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
            "tutor_university": "UC Berkeley",
            "level": "Beginner to Advanced",
            "duration_hours": 1,
            "credit_cost": 1,
            "description": "Master auto-layout, design tokens, responsive components, interactive micro-animations, and client-ready design handoffs.",
            "prerequisites": "Free Figma account installed.",
            "syllabus": [
                "Design principles: visual hierarchy, typography, colors",
                "Auto Layout 5.0 and responsive wireframing",
                "Component systems and variant architecture",
                "Interactive prototyping and micro-interactions"
            ],
            "availability": ["Tuesday 3-5 PM", "Thursday 4-6 PM", "Sunday 2-5 PM"],
            "status": "approved",
            "rating": 5.0,
            "students_taught": 18,
            "created_at": five_days_ago,
        },
        {
            "_id": "skill_python_ml",
            "title": "Practical Machine Learning with Python & Scikit-Learn",
            "category": "Data Science",
            "tutor_id": "student_marcus",
            "tutor_name": "Marcus Chen",
            "tutor_avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
            "tutor_university": "MIT",
            "level": "Intermediate",
            "duration_hours": 1,
            "credit_cost": 1,
            "description": "Understand core machine learning pipelines: data cleaning with Pandas, feature engineering, classification, regression, and model evaluation.",
            "prerequisites": "Basic Python syntax.",
            "syllabus": [
                "Data manipulation with Pandas and NumPy",
                "Exploratory Data Analysis and data visualization",
                "Supervised learning: Random Forests, SVMs, Logistic Regression",
                "Model validation metrics: ROC-AUC, precision, recall"
            ],
            "availability": ["Friday 2-5 PM", "Saturday 1-4 PM"],
            "status": "approved",
            "rating": 4.88,
            "students_taught": 22,
            "created_at": four_days_ago,
        },
        {
            "_id": "skill_spanish_conversation",
            "title": "Conversational Spanish & Accent Reduction for Beginners",
            "category": "Languages",
            "tutor_id": "student_sophia",
            "tutor_name": "Sophia Taylor",
            "tutor_avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
            "tutor_university": "Columbia University",
            "level": "Beginner",
            "duration_hours": 1,
            "credit_cost": 1,
            "description": "Practical speaking sessions focusing on natural dialogue, everyday vocabulary, travel scenarios, and native pronunciation drills.",
            "prerequisites": "No previous Spanish experience required.",
            "syllabus": [
                "Essential greetings, self-introduction, and questions",
                "Pronunciation secrets: rolling R's and clear vowel sounds",
                "Everyday scenarios: ordering food, asking directions, social chat",
                "Common idioms and cultural etiquette"
            ],
            "availability": ["Monday 6-8 PM", "Thursday 6-8 PM", "Saturday 11 AM-1 PM"],
            "status": "approved",
            "rating": 4.95,
            "students_taught": 15,
            "created_at": four_days_ago,
        },
        {
            "_id": "skill_public_speaking",
            "title": "Public Speaking, Pitch Decks & Executive Presence",
            "category": "Business & Communication",
            "tutor_id": "student_david",
            "tutor_name": "David Kim",
            "tutor_avatar": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
            "tutor_university": "NYU Stern",
            "level": "All Levels",
            "duration_hours": 1,
            "credit_cost": 1,
            "description": "Overcome speech anxiety, structure compelling stories, use vocal variety, and deliver pitches that win competitions and buy-in.",
            "prerequisites": "A short 1-minute topic idea you want to speak about.",
            "syllabus": [
                "The 3-act storytelling structure for presentations",
                "Body language, stage control, and eye contact",
                "Vocal dynamics: pacing, pauses, and projection",
                "Live mock pitch practice and instant critique"
            ],
            "availability": ["Wednesday 4-6 PM", "Sunday 1-3 PM"],
            "status": "approved",
            "rating": 4.9,
            "students_taught": 11,
            "created_at": three_days_ago,
        },
        {
            "_id": "skill_financial_literacy",
            "title": "Financial Literacy, Budgeting & Student Investing",
            "category": "Finance",
            "tutor_id": "student_david",
            "tutor_name": "David Kim",
            "tutor_avatar": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
            "tutor_university": "NYU Stern",
            "level": "Beginner",
            "duration_hours": 1,
            "credit_cost": 1,
            "description": "Demystify credit scores, student loan management, high-yield savings accounts, index fund investing, and personal budgeting templates.",
            "prerequisites": "None.",
            "syllabus": [
                "Budgeting frameworks: 50/30/20 rule and expense tracking",
                "Building and maintaining a 750+ credit score",
                "Roth IRA vs Traditional 401(k) and low-cost index funds",
                "Common student financial pitfalls to avoid"
            ],
            "availability": ["Tuesday 5-7 PM", "Thursday 5-7 PM"],
            "status": "approved",
            "rating": 4.92,
            "students_taught": 9,
            "created_at": three_days_ago,
        },
        {
            "_id": "skill_photography_lightroom",
            "title": "Digital Photography & Lightroom Color Grading",
            "category": "Creative Arts",
            "tutor_id": "student_priya",
            "tutor_name": "Priya Sharma",
            "tutor_avatar": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
            "tutor_university": "UC Berkeley",
            "level": "Beginner",
            "duration_hours": 1,
            "credit_cost": 1,
            "description": "Learn manual camera exposure (aperture, shutter speed, ISO), composition techniques, and professional color grading in Adobe Lightroom.",
            "prerequisites": "Smartphone camera or DSLR/Mirrorless camera.",
            "syllabus": [
                "The exposure triangle simplified",
                "Framing: Rule of thirds, leading lines, framing",
                "Lightroom editing: Tone curves, HSL sliders, masking",
                "Developing a consistent aesthetic preset"
            ],
            "availability": ["Sunday 10 AM-12 PM", "Wednesday 6-8 PM"],
            "status": "approved",
            "rating": 5.0,
            "students_taught": 8,
            "created_at": two_days_ago,
        },
        {
            "_id": "skill_dsa_prep",
            "title": "Data Structures & Algorithms Tech Interview Prep",
            "category": "Technology",
            "tutor_id": "student_alex",
            "tutor_name": "Alex Rivera",
            "tutor_avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
            "tutor_university": "Stanford University",
            "level": "Advanced",
            "duration_hours": 1,
            "credit_cost": 1,
            "description": "Master two-pointer patterns, sliding window, binary search, tree traversals, and dynamic programming patterns for tech interviews.",
            "prerequisites": "Proficiency in one programming language (Python, C++, Java, JS).",
            "syllabus": [
                "Time & space complexity analysis (Big O)",
                "Arrays & Hash Tables: Two-pointer and sliding window",
                "Trees & Graphs: BFS, DFS, and topological sort",
                "Live mock coding session with LeetCode medium questions"
            ],
            "availability": ["Thursday 4-6 PM", "Saturday 2-4 PM"],
            "status": "approved",
            "rating": 4.92,
            "students_taught": 12,
            "created_at": two_days_ago,
        },
        # Pending skills for Admin Review
        {
            "_id": "skill_solidity_blockchain",
            "title": "Smart Contracts & Decentralized Apps with Solidity",
            "category": "Technology",
            "tutor_id": "student_marcus",
            "tutor_name": "Marcus Chen",
            "tutor_avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
            "tutor_university": "MIT",
            "level": "Intermediate",
            "duration_hours": 1,
            "credit_cost": 1,
            "description": "Learn Solidity syntax, ERC-20 token creation, gas optimization, security patterns, and testing with Hardhat.",
            "prerequisites": "Knowledge of object-oriented programming.",
            "syllabus": [
                "EVM fundamentals and gas mechanics",
                "Solidity types, modifiers, and inheritance",
                "Deploying smart contracts to testnets",
                "Security auditing best practices"
            ],
            "availability": ["Monday 5-7 PM", "Friday 3-5 PM"],
            "status": "pending",
            "rating": 0,
            "students_taught": 0,
            "created_at": yesterday,
        },
        {
            "_id": "skill_creative_screenwriting",
            "title": "Creative Screenwriting & Visual Storytelling",
            "category": "Creative Arts",
            "tutor_id": "student_sophia",
            "tutor_name": "Sophia Taylor",
            "tutor_avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
            "tutor_university": "Columbia University",
            "level": "Beginner",
            "duration_hours": 1,
            "credit_cost": 1,
            "description": "From logline to final draft: character arcs, dialogue rhythm, scene beats, and standard screenplay formatting.",
            "prerequisites": "Passion for stories and movies.",
            "syllabus": [
                "Logline and theme construction",
                "Character archetypes and emotional stakes",
                "Scene economy and natural dialogue",
                "Pitching your screenplay treatment"
            ],
            "availability": ["Tuesday 4-6 PM", "Thursday 4-6 PM"],
            "status": "pending",
            "rating": 0,
            "students_taught": 0,
            "created_at": yesterday,
        }
    ]

    for skill in skills_data:
        skills_col.insert_one(skill)

    # 5. Bookings
    bookings_data = [
        # Completed session: Priya learned React from Alex
        {
            "_id": "booking_001",
            "skill_id": "skill_react_web",
            "skill_title": "Full-Stack Web Development with React & Node",
            "tutor_id": "student_alex",
            "tutor_name": "Alex Rivera",
            "learner_id": "student_priya",
            "learner_name": "Priya Sharma",
            "learner_avatar": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
            "session_date": yesterday[:10],
            "session_time": "16:00 - 17:00",
            "duration_hours": 1,
            "credit_cost": 1,
            "status": "completed",
            "meeting_platform": "google_meet",
            "meeting_link": "https://meet.google.com/xrq-pmza-tvc",
            "learner_notes": "Excited to connect my Figma design with a live React frontend!",
            "certificate_id": "cert_sc_001",
            "created_at": three_days_ago,
            "completed_at": yesterday,
        },
        # Completed session: Alex learned UI/UX from Priya
        {
            "_id": "booking_002",
            "skill_id": "skill_figma_design",
            "skill_title": "Modern UI/UX Design & Prototyping in Figma",
            "tutor_id": "student_priya",
            "tutor_name": "Priya Sharma",
            "learner_id": "student_alex",
            "learner_name": "Alex Rivera",
            "learner_avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
            "session_date": two_days_ago[:10],
            "session_time": "15:00 - 16:00",
            "duration_hours": 1,
            "credit_cost": 1,
            "status": "completed",
            "meeting_platform": "zoom",
            "meeting_link": "https://zoom.us/j/84920319920?pwd=SKC2026",
            "zoom_meeting_id": "849 2031 9920",
            "zoom_passcode": "SKC2026",
            "learner_notes": "Want to understand Auto-layout and design system tokens.",
            "certificate_id": "cert_sc_002",
            "created_at": four_days_ago,
            "completed_at": two_days_ago,
        },
        # Upcoming confirmed session: Sophia learning React from Alex
        {
            "_id": "booking_003",
            "skill_id": "skill_react_web",
            "skill_title": "Full-Stack Web Development with React & Node",
            "tutor_id": "student_alex",
            "tutor_name": "Alex Rivera",
            "learner_id": "student_sophia",
            "learner_name": "Sophia Taylor",
            "learner_avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
            "session_date": (datetime.datetime.utcnow() + datetime.timedelta(days=1)).strftime("%Y-%m-%d"),
            "session_time": "17:00 - 18:00",
            "duration_hours": 1,
            "credit_cost": 1,
            "status": "confirmed",
            "meeting_platform": "google_meet",
            "meeting_link": "https://meet.google.com/kdj-hyun-mop",
            "learner_notes": "Starting from scratch with web design.",
            "created_at": yesterday,
        },
        # Upcoming confirmed session: David learning Machine Learning from Marcus
        {
            "_id": "booking_004",
            "skill_id": "skill_python_ml",
            "skill_title": "Practical Machine Learning with Python & Scikit-Learn",
            "tutor_id": "student_marcus",
            "tutor_name": "Marcus Chen",
            "learner_id": "student_david",
            "learner_name": "David Kim",
            "learner_avatar": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
            "session_date": (datetime.datetime.utcnow() + datetime.timedelta(days=2)).strftime("%Y-%m-%d"),
            "session_time": "14:00 - 15:00",
            "duration_hours": 1,
            "credit_cost": 1,
            "status": "confirmed",
            "meeting_platform": "zoom",
            "meeting_link": "https://zoom.us/j/91244301829?pwd=SKC8821",
            "zoom_meeting_id": "912 4430 1829",
            "zoom_passcode": "SKC8821",
            "learner_notes": "Want to use ML models for quantitative financial analysis.",
            "created_at": yesterday,
        }
    ]

    for b in bookings_data:
        bookings_col.insert_one(b)

    # 6. Certificates for completed sessions
    certificates_data = [
        {
            "_id": "cert_sc_001",
            "certificate_number": "SKC-2026-8942",
            "student_id": "student_priya",
            "student_name": "Priya Sharma",
            "skill_id": "skill_react_web",
            "skill_title": "Full-Stack Web Development with React & Node",
            "tutor_id": "student_alex",
            "tutor_name": "Alex Rivera",
            "tutor_title": "Lead Instructor / Software Engineer",
            "hours_completed": 1,
            "credits_exchanged": 1,
            "issue_date": yesterday[:10],
            "verification_url": "https://skillchain.org/verify/SKC-2026-8942",
            "status": "verified",
            "created_at": yesterday
        },
        {
            "_id": "cert_sc_002",
            "certificate_number": "SKC-2026-5519",
            "student_id": "student_alex",
            "student_name": "Alex Rivera",
            "skill_id": "skill_figma_design",
            "skill_title": "Modern UI/UX Design & Prototyping in Figma",
            "tutor_id": "student_priya",
            "tutor_name": "Priya Sharma",
            "tutor_title": "Product Designer & HCI Specialist",
            "hours_completed": 1,
            "credits_exchanged": 1,
            "issue_date": two_days_ago[:10],
            "verification_url": "https://skillchain.org/verify/SKC-2026-5519",
            "status": "verified",
            "created_at": two_days_ago
        }
    ]

    for cert in certificates_data:
        certificates_col.insert_one(cert)

    # 7. Wallet Transactions (Time Credit Audit Ledger)
    transactions_data = [
        # Starter credits
        {"_id": "tx_01", "user_id": "student_alex", "type": "welcome_bonus", "amount": 2, "balance_after": 2, "description": "Welcome bonus starter credits", "created_at": five_days_ago},
        {"_id": "tx_02", "user_id": "student_priya", "type": "welcome_bonus", "amount": 2, "balance_after": 2, "description": "Welcome bonus starter credits", "created_at": five_days_ago},
        {"_id": "tx_03", "user_id": "student_marcus", "type": "welcome_bonus", "amount": 2, "balance_after": 2, "description": "Welcome bonus starter credits", "created_at": five_days_ago},
        {"_id": "tx_04", "user_id": "student_sophia", "type": "welcome_bonus", "amount": 2, "balance_after": 2, "description": "Welcome bonus starter credits", "created_at": five_days_ago},
        {"_id": "tx_05", "user_id": "student_david", "type": "welcome_bonus", "amount": 2, "balance_after": 2, "description": "Welcome bonus starter credits", "created_at": five_days_ago},
        # Alex earned credit teaching React to Priya
        {"_id": "tx_06", "user_id": "student_alex", "type": "earned_teaching", "amount": 1, "balance_after": 3, "description": "Earned 1 credit teaching React to Priya Sharma", "booking_id": "booking_001", "created_at": yesterday},
        # Priya spent credit learning React
        {"_id": "tx_07", "user_id": "student_priya", "type": "spent_learning", "amount": -1, "balance_after": 1, "description": "Spent 1 credit learning React from Alex Rivera", "booking_id": "booking_001", "created_at": yesterday},
        # Priya earned credit teaching Figma to Alex
        {"_id": "tx_08", "user_id": "student_priya", "type": "earned_teaching", "amount": 1, "balance_after": 2, "description": "Earned 1 credit teaching Figma to Alex Rivera", "booking_id": "booking_002", "created_at": two_days_ago},
        # Alex spent credit learning Figma
        {"_id": "tx_09", "user_id": "student_alex", "type": "spent_learning", "amount": -1, "balance_after": 2, "description": "Spent 1 credit learning Figma from Priya Sharma", "booking_id": "booking_002", "created_at": two_days_ago},
        # Admin incentive reward to Marcus for high teaching volume
        {"_id": "tx_10", "user_id": "student_marcus", "type": "admin_grant", "amount": 2, "balance_after": 5, "description": "Platform recognition grant: Top Rated STEM Mentor", "created_at": yesterday},
    ]

    for tx in transactions_data:
        transactions_col.insert_one(tx)

    # 8. Reviews
    reviews_data = [
        {
            "_id": "rev_01",
            "skill_id": "skill_react_web",
            "tutor_id": "student_alex",
            "learner_id": "student_priya",
            "learner_name": "Priya Sharma",
            "rating": 5,
            "comment": "Alex is phenomenal! He walked me through React state and how to hook it up to APIs with incredible clarity. Worth every minute!",
            "created_at": yesterday
        },
        {
            "_id": "rev_02",
            "skill_id": "skill_figma_design",
            "tutor_id": "student_priya",
            "learner_id": "student_alex",
            "learner_name": "Alex Rivera",
            "rating": 5,
            "comment": "Priya made Auto Layout click for me in 10 minutes. Her design system structure helped me organize our web project beautifully.",
            "created_at": two_days_ago
        }
    ]

    for rev in reviews_data:
        reviews_col.insert_one(rev)

    # 9. Messages
    messages_data = [
        {
            "_id": "msg_01",
            "sender_id": "student_priya",
            "sender_name": "Priya Sharma",
            "receiver_id": "student_alex",
            "message": "Hi Alex! Really looking forward to our React session tomorrow. Should I have Node installed in advance?",
            "read": True,
            "created_at": three_days_ago
        },
        {
            "_id": "msg_02",
            "sender_id": "student_alex",
            "sender_name": "Alex Rivera",
            "receiver_id": "student_priya",
            "message": "Hey Priya! Yes, Node 18+ and VS Code would be awesome. I will prepare a sample repo for us!",
            "read": True,
            "created_at": three_days_ago
        },
        {
            "_id": "msg_03",
            "sender_id": "student_priya",
            "sender_name": "Priya Sharma",
            "receiver_id": "student_alex",
            "message": "Thank you so much for the session! The certificate just arrived on my dashboard.",
            "read": True,
            "created_at": yesterday
        },
        {
            "_id": "msg_04",
            "sender_id": "student_sophia",
            "sender_name": "Sophia Taylor",
            "receiver_id": "student_alex",
            "message": "Hello Alex! I booked your React slot for tomorrow at 5 PM. Excited to learn!",
            "read": False,
            "created_at": yesterday
        }
    ]

    for msg in messages_data:
        messages_col.insert_one(msg)

    return {"status": "seeded_successfully"}
