# Tài liệu API

## Quy ước
Phần lớn mutation nội bộ dùng Next.js Server Actions, không có REST endpoint riêng. Route handlers chủ yếu phục vụ auth, integration, background keep-alive, SSE và PWA.

## Route handlers
| Method | Path | Input/Auth | Kết quả chính |
|---|---|---|---|
| GET/POST | `/api/auth/[...nextauth]` | Auth.js request; Google/credentials | session, callback, sign-in/out |
| POST | `/api/auth/login` | JSON phone/password; Zod | 200 user; 400/401/500 |
| POST | `/api/auth/register` | JSON name/phone/password | 200; 409 phone trùng; 400/500 |
| POST | `/api/auth/forgot-password` | phone; in-process rate limit | 200/400/429/502/503/500 |
| POST | `/api/auth/reset-password` | phone/OTP/newPassword | đổi password; 200/400/500 |
| POST | `/api/internal/ingest/facebook-matches` | token; 1-50 item Zod | CREATED/UPDATED/REJECTED |
| GET | `/api/cron/supabase-keep-alive` | bearer hoặc query token | `SELECT 1`; 401/500/503 |
| GET | `/api/notifications/stream` | ADMIN session | SSE; 403 |
| GET | `/api/pwa/public-key` | không auth | public VAPID key |
| POST/DELETE | `/api/pwa/subscribe` | authenticated + schema | upsert/delete |
| POST | `/api/pwa/test` | authenticated + optional fields | gửi push |

## API nội bộ qua Server Actions
- **Teams**: create/update/delete team; logo/cover/social; add/update/remove member; tạo team match.
- **Matches**: create, parse AI, accept/reject request, cancel/delete, squad assignment/balance, update needed players/result, public match flow, MVP vote.
- **Tournaments**: CRUD, participant/player, fixture, match result.
- **Fields**: search/admin management.
- **Notifications**: mark read.

## Contract liên quan intent

### `getTeamPlayerStandings(teamId)`
- **Loại**: server query, không phải endpoint công khai.
- **Input**: team UUID.
- **Output hiện tại**: thành viên hiện tại + `goals`, `assists`, `saves`, `mvpAwards`, `matches`, `points`, `pointsPerMatch`, `rank`.
- **Nguồn hiện tại**: TeamMember; PlayerStat groupBy; MVP session; MatchSquadMember nội bộ completed.
- **Contract đích**: giữ goals/assists/saves, tính `matches` từ `MatchSquadMember` trong trận `COMPLETED`; bỏ `mvpAwards`; giữ/loại `pointsPerMatch` theo consumer thực tế, hiện chưa được UI dùng.

### `updateMatchResult(formData)`
- **Input**: `matchId`, score, scorer/assist rows, save rows; Zod server validation.
- **Rule**: scorer/assist/save phải là `MatchSquadMember` hợp lệ; nội bộ phải có side A/B.
- **Write**: transaction set `Match.status=COMPLETED`, score/goal events, delete/replace PlayerStat theo user.
- **Important**: một người đã đá nhưng không có goal/assist/save sẽ không có PlayerStat; call chain phải dùng squad để đếm trận.

### MVP APIs
`createMatchMvpSession`, `submitMvpVote`, `closeMvpVote` và các query trong `mvp-vote.ts` vẫn phục vụ match detail/vote link. Intent chỉ loại MVP khỏi standings và công thức điểm, không yêu cầu xóa API vote hay schema.

## Navigation URL surfaces
Kế thừa route `/matches`, `/matches/[id]?tab=...`, `/teams`, `/teams/[id]`, `/tournaments` và các route khác từ CodeKB trước. Tab URL không là trọng tâm focused run này.
