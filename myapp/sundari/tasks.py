from celery import shared_task


@shared_task(bind=True, autoretry_for=(TimeoutError,), retry_backoff=True, max_retries=2)
def scrape_instagram_profile(self, username):
    from .views import get_instagram_user_data

    import asyncio

    return asyncio.run(get_instagram_user_data(username))