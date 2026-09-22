from django.urls import path

from .views import (
    ActiveUsersView,
    CategoryListView,
    CategoryRankingsView,
    InstagramHandleSearchView,
    DailyRankingsView,
    PaymentView,
    SundariListView,
    VerifyPaymentView,
    RetriveInstaUserData,
    InstagramProfileTaskStatusView,
)


urlpatterns = [
    path("active-users/", ActiveUsersView.as_view(), name="active-users"),
    path("categories/", CategoryListView.as_view(), name="category-list"),
    path("category-rankings/", CategoryRankingsView.as_view(), name="category-rankings"),
    path("sundari/<str:instagram_handle>/", PaymentView.as_view(), name="sundari-payment"),
    path("verify-payment/<str:order_id>/", VerifyPaymentView.as_view(), name="verify-payment"),
    path("sundaris/", SundariListView.as_view(), name="sundari-list"),
    path("search/", InstagramHandleSearchView.as_view(), name="instagram-handle-search"),
    path("daily-rankings/", DailyRankingsView.as_view(), name="daily-rankings"),
    path("insta_user/<str:username>/", RetriveInstaUserData.as_view(), name="insta-user"),
    path(
        "insta_user/status/<str:task_id>/",
        InstagramProfileTaskStatusView.as_view(),
        name="insta-user-status",
    ),
]