# VentureFactory Ops: Restart & Maintenance Guide

## 1. Restart Only VentureFactory Stack (Most Common)

From:

```
cd /srv/venturefactory
```

Restart everything in this stack:
```
docker compose restart
```

Restart only API:
```
docker compose restart vf-api
```

Restart only Web:
```
docker compose restart vf-web
```

Restart only Caddy:
```
docker compose restart vf-caddy
```

---

## 2. Rebuild + Restart (after code changes)

If you changed backend or frontend code:

```
cd /srv/venturefactory
docker compose up -d --build
```

If only API changed:
```
docker compose up -d --build vf-api
```

If only Web changed:
```
docker compose up -d --build vf-web
```

---

## 3. Full Clean Restart (Safe Mode)

If something feels weird or stuck:

```
cd /srv/venturefactory
docker compose down
docker compose up -d
```

---

## 4. Nuclear Reset (Only if necessary)

Stops containers and removes volumes (**⚠ deletes DB data**):

```
docker compose down -v
docker compose up -d
```

Do **NOT** use this unless you intentionally want to wipe database.

---

## 5. Restart Entire Ubuntu Machine

```
sudo reboot
```

After reboot, Docker should auto-start containers because we used:

```
restart: unless-stopped
```

You can verify:

```
docker ps
```

---

## 6. Check Everything Is Healthy

```
docker compose ps
curl http://localhost/api/health
```

---

## Recommended Daily Dev Flow

For development:

- Code change → `docker compose up -d --build vf-api`
- Infra issue → `docker compose restart`
- Weird state → `docker compose down && docker compose up -d`
