from django.apps import AppConfig


class ApiConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'api'

    def ready(self):
        try:
            from .seed_data import seed_database_if_empty
            seed_database_if_empty()
        except Exception as e:
            print(f"[SkillChain] Seed on ready skipped/failed: {e}")
