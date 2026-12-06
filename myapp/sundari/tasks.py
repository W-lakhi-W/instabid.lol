from celery import shared_task


@shared_task(
    bind=True,
    autoretry_for=(RuntimeError, TimeoutError),
    retry_backoff=True,
    max_retries=2,
)
def fetch_instagram_profile(self, username):
    from .views import get_instagram_user_data

    return get_instagram_user_data(username)