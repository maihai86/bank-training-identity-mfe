# syntax=docker/dockerfile:1
# Context = bundle production của CI; `src` = gốc repo (build context phụ) để lấy cấu hình nginx.
FROM nginxinc/nginx-unprivileged:1.31-alpine
USER root
RUN apk upgrade --no-cache
COPY --from=src docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY . /usr/share/nginx/html
USER 101
EXPOSE 8080
