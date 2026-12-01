from django.urls import path, re_path
from django.views.generic import TemplateView
from . import views

urlpatterns = [
    path('', views.home_view, name='home'), 
    path('about/', views.about_view, name='about'),
    
    path('news/', views.news_list_view, name='news_list'),
    re_path(r'^news/(?P<year>[0-9]{4})/(?P<slug>[-\w]+)/$', views.news_detail_view, name='news_detail'),
    
    path('glossary/', views.glossary_index, name='glossary'),
    path('glossary/create/', views.glossary_create, name='glossary_create'),
    path('glossary/edit/<int:id>/', views.glossary_edit, name='glossary_edit'),
    path('glossary/delete/<int:id>/', views.glossary_delete, name='glossary_delete'),

    path('contacts/', views.contacts_view, name='contacts'),
    path('api/contacts/', views.contacts_api_view, name='contacts_api'),
    path(
        'js-tasks/',
        TemplateView.as_view(template_name='info/js_tasks.html'),
        name='js_tasks',
    ),

    path('vacancies/', views.vacancies_view, name='vacancies'),
    path('privacy/', views.privacy_view, name='privacy'),
    path('reviews/', views.reviews_view, name='reviews_info'),
]
