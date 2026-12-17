FROM node:22.23.5-bookworm@sha256:7c400d78797d8cbe3f6bb21d2227b86af4cd24b0014cc9f62ff989cc16de988e AS build
WORKDIR /src
ADD --keep-git-dir=true https://github.com/keygen-sh/keygen-portal.git#dd14934c8af2913281c3749b86a9f51b2117e9a3 .
RUN git config --global --add safe.directory /src \
    && test "$(git rev-parse HEAD)" = dd14934c8af2913281c3749b86a9f51b2117e9a3 \
    && npm install --global --no-audit --no-fund pnpm@10.34.9 \
    && pnpm install --frozen-lockfile

COPY nginx.conf prepare.mjs /packaging/
ARG VITE_KEYGEN_HOST
ARG VITE_KEYGEN_ACCOUNT_ID
ENV VITE_KEYGEN_MODE=singleplayer \
    VITE_KEYGEN_EDITION=CE \
    VITE_KEYGEN_VERSION=1.8 \
    VITE_KEYGEN_AUTHENTICATION_SCHEME=token
RUN pnpm build && node /packaging/prepare.mjs

FROM nginx:1.30.8-alpine3.24-slim@sha256:e9eaa7298465eab06d618c51556fdcf3fb5061f9ff40bd28ee898fbd7ee7f900
COPY --from=build /src/dist/ /srv/portal/
COPY --from=build /src/LICENSE.md /srv/portal/LICENSE.txt
COPY --from=build /src/portal-nginx.conf /etc/nginx/nginx.conf
USER nginx
EXPOSE 8080
ENTRYPOINT ["nginx"]
CMD ["-g", "daemon off;"]
