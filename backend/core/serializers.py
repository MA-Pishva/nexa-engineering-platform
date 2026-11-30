from rest_framework import serializers
from .models import SlideshowSlide, CompanyValue


class SlideshowSlideSerializer(serializers.ModelSerializer):
    class Meta:
        model = SlideshowSlide
        fields = ['id', 'title', 'subtitle', 'image', 'link']


class CompanyValueSerializer(serializers.ModelSerializer):
    class Meta:
        model = CompanyValue
        fields = ['id', 'icon', 'title', 'description']
