FROM php:8.3-fpm

RUN apt-get update && apt-get install -y \
    build-essential libpng-dev libjpeg-dev libonig-dev libxml2-dev zip unzip curl git \
    libpq-dev libzip-dev nodejs npm

