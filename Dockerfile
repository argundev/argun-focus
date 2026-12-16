FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY . /usr/share/nginx/html
RUN rm -rf /usr/share/nginx/html/Dockerfile /usr/share/nginx/html/nginx.conf /usr/share/nginx/html/.gitignore /usr/share/nginx/html/build.mjs /usr/share/nginx/html/README.md /usr/share/nginx/html/.claude /usr/share/nginx/html/legal/*/body.html
EXPOSE 80
