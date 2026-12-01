# Mô hình dữ liệu trận công khai

## Đầu vào

Đặc tả dựa trên [requirements.md](../../inception/requirements-analysis/requirements.md), [developer-scan.md](../../inception/reverse-engineering/developer-scan.md), CodeKB tại `aidlc/spaces/default/codekb/rap-keo/`, [schema.prisma](../../../../../../../prisma/schema.prisma) và [ERD.md](../../../../../../../docs/ERD.md). Scope refactor không có `components.md`, Unit hoặc contract input; không giả định các artifact đó tồn tại.

## Nguồn sự thật

```yaml
entities:
  Match:
    description: Một trận hoặc kèo; mọi bản ghi đều có thể được đọc công khai.
    attributes:
      id: { type: uuid, required: true, unique: true }
      creatorId: { type: uuid, required: true, references: User.id }
      teamId: { type: uuid, required: false, references: Team.id }
      matchType: { type: enum, required: true, values: [FIND_OPPONENT, NEED_PLAYERS, INTERNAL] }
      fieldType: { type: enum, required: true, values: [F5, F7, F11] }
      skillTiers: { type: enum[], required: true }
      fieldId: { type: uuid, required: false, references: Field.id }
      area: { type: string, required: false }
      location: { type: geography, required: false }
      fieldAtCreationStatus: { type: enum, required: false }
      playTimes: { type: datetime[], required: true }
      neededPlayers: { type: integer, required: false, min: 0 }
      note: { type: text, required: false }
      status: { type: enum, required: true, values: [OPEN, MATCHED, CONFIRMED, COMPLETED, CANCELLED, EXPIRED] }
      homeScore: { type: integer, required: false, min: 0 }
      awayScore: { type: integer, required: false, min: 0 }
      opponentName: { type: string, required: false }
      sideAName: { type: string, required: false }
      sideBName: { type: string, required: false }
      sourcePlatform: { type: enum, required: false, values: [FACEBOOK] }
      sourceExternalId: { type: string, required: false }
      sourcePostUrl: { type: string, required: false }
      sourcePosterName: { type: string, required: false }
      sourcePhone: { type: string, required: false, sensitive: true, public_contact_only_when_existing_flow_allows: true }
      sourceTeamName: { type: string, required: false }
      sourceTeamNameSource: { type: enum, required: false, values: [NORMALIZED, RAW_TEXT, POSTER_NAME] }
      sourcePostedAt: { type: datetime, required: false }
      sourceScrapedAt: { type: datetime, required: false }
      squadSeededAt: { type: datetime, required: false }
      tournamentId: { type: uuid, required: false, references: Tournament.id }
      round: { type: integer, required: false, min: 1 }
      createdAt: { type: datetime, required: true }
      updatedAt: { type: datetime, required: true }
    constraints:
      - Không có thuộc tính private/public và không có trạng thái truy cập theo bản ghi.
      - matchType INTERNAL giữ ý nghĩa trận nội bộ, không hạn chế quyền đọc trang.
      - Xóa trường isPrivate không xóa Match hoặc các quan hệ của Match.
      - sourceTeamName là snapshot tên nguồn; không thay thế Team.name hoặc creator.name.
      - Match có tournamentId dùng participant/fixture data của giải, không suy ra đội hình từ roster Team.
  Team:
    description: Đội gắn với một trận do đội tạo hoặc đại diện.
    attributes:
      id: { type: uuid, required: true, unique: true }
      ownerId: { type: uuid, required: true, references: User.id }
      members: { type: TeamMember[], required: true }
  TeamMember:
    description: Thành viên đội, dùng để xác định quyền quản trị và danh tính hiển thị.
    attributes:
      teamId: { type: uuid, required: true, references: Team.id }
      userId: { type: uuid, required: true, references: User.id }
      role: { type: enum, required: true, values: [OWNER, MEMBER] }
      displayName: { type: string, required: false }
      phone: { type: string, required: false, sensitive: true }
  User:
    description: Người tạo, thành viên, cầu thủ hoặc người thao tác trên trận.
    attributes:
      id: { type: uuid, required: true, unique: true }
      role: { type: enum, required: true, values: [USER, ADMIN] }
      name: { type: string, required: false }
      phone: { type: string, required: false, sensitive: true }
  Field:
    description: Sân gắn với trận nếu đã được chọn hoặc xác định.
    attributes:
      id: { type: uuid, required: true, unique: true }
      name: { type: string, required: true }
      address: { type: string, required: false }
  MatchRequest:
    description: Yêu cầu ghép đội với một trận.
    attributes:
      id: { type: uuid, required: true, unique: true }
      matchId: { type: uuid, required: true, references: Match.id }
      requesterId: { type: uuid, required: true, references: User.id }
      requesterTeamId: { type: uuid, required: false, references: Team.id }
      status: { type: enum, required: true, values: [PENDING, ACCEPTED, REJECTED, CANCELLED] }
  MatchSquadMember:
    description: Cầu thủ được ghi nhận trong đội hình của trận.
    attributes:
      matchId: { type: uuid, required: true, references: Match.id }
      userId: { type: uuid, required: true, references: User.id }
      internalSide: { type: enum, required: false, values: [SIDE_A, SIDE_B, BENCH] }
      unique: [matchId, userId]
  PlayerStat:
    description: Thống kê bàn thắng, kiến tạo và cứu thua của cầu thủ trong trận.
    attributes:
      matchId: { type: uuid, required: true, references: Match.id }
      teamId: { type: uuid, required: false, references: Team.id }
      userId: { type: uuid, required: false, references: User.id }
      participantPlayerId: { type: uuid, required: false, references: TournamentPlayer.id }
      participantId: { type: uuid, required: false, references: TournamentParticipant.id }
      displayName: { type: string, required: true, snapshot_not_safe_as_User_name: true }
      goals: { type: integer, required: true, min: 0 }
      assists: { type: integer, required: true, min: 0 }
      saves: { type: integer, required: true, min: 0 }
  Tournament:
    description: Giải đấu chứa các fixture match.
    attributes:
      id: { type: uuid, required: true, unique: true }
      name: { type: string, required: true }
  TournamentParticipant:
    description: Đội hoặc nhóm tham gia giải; sở hữu snapshot hiển thị và có thể gắn team thật.
    attributes:
      id: { type: uuid, required: true, unique: true }
      tournamentId: { type: uuid, required: true, references: Tournament.id }
      teamId: { type: uuid, required: false, references: Team.id }
      displayName: { type: string, required: true }
  TournamentPlayer:
    description: Cầu thủ của participant trong giải, có thể liên kết user hoặc chỉ có tên.
    attributes:
      id: { type: uuid, required: true, unique: true }
      participantId: { type: uuid, required: true, references: TournamentParticipant.id }
      userId: { type: uuid, required: false, references: User.id }
      displayName: { type: string, required: true }
  MatchMvpVoteSession:
    description: Phiên bình chọn MVP và điều kiện truy cập bình chọn theo trận.
    attributes:
      id: { type: uuid, required: true, unique: true }
      matchId: { type: uuid, required: true, unique: true, references: Match.id }
      tokenHash: { type: string, required: true, unique: true }
      expiresAt: { type: datetime, required: true }
      closedAt: { type: datetime, required: false }
      winnerUserId: { type: uuid, required: false, references: User.id }
  MatchMvpVote:
    description: Phiếu MVP của một người bỏ phiếu cho một cầu thủ.
    attributes:
      sessionId: { type: uuid, required: true, references: MatchMvpVoteSession.id }
      voterUserId: { type: uuid, required: true, references: User.id }
      candidateUserId: { type: uuid, required: true, references: User.id }
      unique: [sessionId, voterUserId]
relationships:
  - { from: Team, to: Match, cardinality: "1 to 0..n", direction: "Team owns/represents matches" }
  - { from: User, to: Match, cardinality: "1 to 0..n", direction: "User creates matches" }
  - { from: Match, to: Field, cardinality: "0..n to 0..1", direction: "Match optionally references a field" }
  - { from: Match, to: MatchRequest, cardinality: "1 to 0..n", direction: "Match receives requests" }
  - { from: Match, to: MatchSquadMember, cardinality: "1 to 0..n", direction: "Match has squad entries" }
  - { from: Match, to: PlayerStat, cardinality: "1 to 0..n", direction: "Match records player statistics" }
  - { from: Match, to: MatchMvpVoteSession, cardinality: "1 to 0..1", direction: "Match has an optional MVP session" }
  - { from: MatchMvpVoteSession, to: MatchMvpVote, cardinality: "1 to 0..n", direction: "Session receives votes" }
  - { from: Team, to: TeamMember, cardinality: "1 to 0..n", direction: "Team has members" }
  - { from: User, to: TeamMember, cardinality: "1 to 0..n", direction: "User belongs to teams" }
  - { from: Tournament, to: Match, cardinality: "1 to 0..n", direction: "Tournament schedules fixtures" }
  - { from: Tournament, to: TournamentParticipant, cardinality: "1 to 0..n", direction: "Tournament admits participants" }
  - { from: TournamentParticipant, to: TournamentPlayer, cardinality: "1 to 0..n", direction: "Participant registers players" }
  - { from: TournamentParticipant, to: PlayerStat, cardinality: "1 to 0..n", direction: "Participant is a source for tournament statistics" }
  - { from: TournamentPlayer, to: PlayerStat, cardinality: "1 to 0..n", direction: "Tournament player is a source for tournament statistics" }
```

## Tóm tắt

Mọi trận cùng dùng một thực thể Match; quyền đọc công khai không còn được lưu thành thuộc tính dữ liệu. `INTERNAL` vẫn phân biệt trận nội bộ và tiếp tục điều khiển cách chia đội. Trận nguồn ngoài giữ `sourceTeamName`; fixture giữ `tournamentId`, `round` và các liên kết participant/player của thống kê. `PlayerStat.displayName` là snapshot lưu trữ, không mặc nhiên là tên an toàn để công khai.
