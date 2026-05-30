from django.db import models
from django.contrib.auth.models import AbstractUser
from django.db.models.signals import post_save
from django.dispatch import receiver

class profile(models.Model):
    ROLE_CHOICES = [
        ('LIBRARIAN', 'Librarian'),
        ('TEACHER', 'Teacher'),
        ('STUDENT', 'Student'),
    ]
    user = models.OneToOneField('accounts.CustomUser', on_delete=models.CASCADE)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='STUDENT')
    max_books = models.PositiveIntegerField(default=3)  # Student default is 3, Teacher default is 10
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return f"{self.user.email} ({self.role})"
    
    def save(self, *args, **kwargs):
        
        if not self.pk:  
            if self.role == 'TEACHER':
                self.max_books = 10
            elif self.role == 'LIBRARIAN':
                self.max_books = 999  
            else:  
                self.max_books = 3
        super().save(*args, **kwargs)
    
@receiver(post_save, sender='accounts.CustomUser')
def create_custom_user_profile(sender, instance, created, **kwargs):
    if created:
        if not hasattr(instance, 'profile'):
            profile.objects.create(user=instance)

class CustomUser(AbstractUser):
    email = models.EmailField(unique=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    def __str__(self) -> str:
        return self.email
    

