FROM nginx:alpine
COPY default.conf /etc/nginx/conf.d/default.conf
WORKDIR /srv/pargara
COPY index.html about.html contact.html styles.css script.js robots.txt sitemap.xml llms.txt ./
COPY assets/ ./assets/
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
