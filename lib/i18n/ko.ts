/**
 * Korean UI catalogue.
 *
 * Keys are the English source strings (see lib/i18n/index.ts) — an entry that
 * goes missing renders English rather than breaking. Sections mirror the
 * dashboard's own shape so a string is findable from the screen it appears on.
 *
 * Style: 해요체 for anything addressed to the owner ("검토해 주세요"), plain
 * noun phrases for labels and nav. Product nouns that Korean marketers use in
 * English stay English — SEO, CTA, RSS, API — because translating them reads
 * as less fluent, not more.
 */
export const KO: Record<string, string> = {
  /* ── nav + shell ─────────────────────────────────────────────────────── */
  'Home': '홈',
  'Strategy': '전략',
  'Write': '글쓰기',
  'Pipeline': '파이프라인',
  'Calendar': '캘린더',
  'Analytics': '분석',
  'Brand voice': '브랜드 보이스',
  'Social': '소셜',
  'Embed': '임베드',
  'Content API': '콘텐츠 API',
  'Billing': '결제',
  'Feedback': '피드백',
  'Toggle navigation': '메뉴 열기',
  'Manage billing': '결제 관리',

  /* ── account menu ────────────────────────────────────────────────────── */
  'Account': '계정',
  'Signed in': '로그인 계정',
  'Billing & plan': '결제 및 플랜',
  'Admin overview': '관리자 개요',
  'Visit your site ↗': '내 사이트 열기 ↗',
  'Grove home page ↗': 'grove 홈 ↗',
  'Log out': '로그아웃',
  'Logging out…': '로그아웃 중…',

  /* ── content API · connected agents (OAuth grants) ───────────────────── */
  'Connected agents': '연결된 에이전트',
  'Approved in a browser, not pasted from here. Disconnecting one stops its access immediately, including any refresh token it still holds.':
    '여기서 붙여넣은 키가 아니라, 브라우저에서 승인한 에이전트예요. 연결을 끊으면 남아 있는 갱신 토큰까지 포함해 접근 권한이 즉시 사라져요.',
  'Nothing connected yet. An agent appears here after you approve it in the browser.':
    '아직 연결된 에이전트가 없어요. 브라우저에서 승인하면 여기에 나타나요.',
  'Could not disconnect that agent. Try again.': '에이전트 연결을 끊지 못했어요. 다시 시도해 주세요.',
  'Disconnect': '연결 끊기',
  'Disconnecting…': '연결 끊는 중…',
  'Disconnected': '연결 해제됨',
  'Cut off access?': '접근을 차단할까요?',
  'Yes, disconnect': '네, 끊을게요',
  'Keep': '유지',
  'read + write': '읽기 + 쓰기',
  'read only': '읽기 전용',
  'connected': '연결일',
  'call': '회 호출',
  'calls': '회 호출',
  'last used': '마지막 사용',
  'refreshed': '갱신',

  /* ── site switcher ───────────────────────────────────────────────────── */
  'Your sites': '내 사이트',
  'Connect another website': '다른 사이트 연결',
  'No site yet': '아직 사이트가 없어요',

  /* ── autopilot + publishing mode ─────────────────────────────────────── */
  'Autopilot on': '자동 발행 켜짐',
  'Autopilot off': '자동 발행 꺼짐',
  'Publishing': '발행',
  'Cadence': '발행 주기',
  'Publish bar': '발행 기준',
  'Auto': '자동',
  'Manual': '수동',
  'Minimum quality score to auto-publish': '자동 발행에 필요한 최소 품질 점수',
  'Publishes almost everything as written': '거의 모든 초안을 그대로 발행합니다.',
  'Drafts below a solid score get rewritten before they publish': '완성도가 충분하지 않은 초안은 다시 써서 발행합니다.',
  'Anything short of excellent gets rewritten before it publishes': '아주 뛰어나지 않은 초안은 모두 다시 써서 발행합니다.',
  'Posts publish automatically on schedule': '예약된 일정에 맞춰 자동으로 발행됩니다',
  'Posts go to the review queue for approval': '발행 전에 검토 대기열로 들어갑니다',
  'Rewrites weak drafts, publishes the rest (recommended)': '완성도가 낮은 초안은 다시 쓰고 나머지는 발행합니다 (권장)',
  'Fatal issues (unsourced numbers, competitor links, broken structure) are always rewritten first — nothing waits for your review.': '치명적인 문제(출처 없는 수치, 경쟁사 링크, 깨진 구조)는 항상 먼저 다시 씁니다. 검토를 기다리는 글은 없어요.',

  /* ── search ──────────────────────────────────────────────────────────── */
  'Search your articles…': '내 글 검색…',
  'Search your articles': '내 글 검색',
  'Clear search': '검색어 지우기',
  'Article search results': '글 검색 결과',
  'Keep typing to search your articles…': '계속 입력하면 글을 찾아드려요…',
  'In review': '검토 중',

  /* ── assistant panel ─────────────────────────────────────────────────── */
  'Agent': '에이전트',
  'New chat': '새 대화',
  'Open agent chat': '에이전트 대화 열기',
  'Close agent chat': '에이전트 대화 닫기',
  'Chat history': '대화 기록',
  'Delete chat': '대화 삭제',
  'Send': '보내기',
  'Changes': '변경 사항',
  'Do it:': '실행:',
  'Ask me anything about your blog — traffic, the plan, setup — or tell me to write something.':
    '블로그에 대해 무엇이든 물어보세요. 유입, 이번 달 계획, 설정은 물론 글을 써 달라고 하셔도 됩니다.',
  'Ask, or type / for commands…': '질문하거나 /를 입력해 명령을 보세요…',
  'Add follow up…': '이어서 질문하기…',
  'Something went wrong — nothing was changed. Try again in a moment.':
    '문제가 생겼습니다. 변경된 내용은 없어요. 잠시 후 다시 시도해 주세요.',
  'Undo failed — you can still restore titles by hand in the editor.':
    '되돌리지 못했습니다. 편집기에서 제목을 직접 수정할 수 있어요.',

  /* ── onboarding bell + activity ──────────────────────────────────────── */
  'Get set up': '설정 마치기',
  'Next': '다음',
  'Optional': '선택',
  'Activity': '활동',
  'Notifications': '알림',
  'No activity yet — queue a topic and the pipeline starts working.':
    '아직 활동이 없습니다. 주제를 등록하면 파이프라인이 움직이기 시작해요.',

  /* ── upsell ──────────────────────────────────────────────────────────── */
  'See plans →': '플랜 보기 →',
  'Not now': '나중에',
  'Close': '닫기',
  'Autopilot is a paid feature': '자동 발행은 유료 기능입니다',
  'Let grove research, write & publish this for you': 'grove가 조사하고, 쓰고, 발행까지 대신합니다',
  'The writing desk is a paid feature': '글쓰기 기능은 유료입니다',
  'Turn any idea into a finished, SEO-ready post': '아이디어 하나를 SEO까지 갖춘 완성된 글로 바꿔드립니다',
  'Programmatic SEO is a paid feature': '프로그래매틱 SEO는 유료 기능입니다',
  'Ship one page per real search, at scale': '실제 검색어 하나당 한 페이지씩, 대규모로 발행하세요',
  'The agent is a paid feature': '에이전트는 유료 기능입니다',
  'Put your marketing agent to work': '마케팅 에이전트에게 일을 맡기세요',
  'Generation is a paid feature': '글 생성은 유료 기능입니다',
  'Re-run this draft through the pipeline': '이 초안을 파이프라인에 다시 태웁니다',
  'Retrying re-researches and re-writes with fresh SERP data. Start a plan to run it.':
    '다시 시도하면 최신 검색 결과로 조사와 집필을 새로 합니다. 플랜을 시작하면 실행할 수 있어요.',
  'AI editing is a paid feature': 'AI 편집은 유료 기능입니다',
  'Rewrite any section in one click': '어떤 문단이든 한 번의 클릭으로 다시 씁니다',
  'Publishing is a paid feature': '발행은 유료 기능입니다',
  'Push this live to your blog': '이 글을 블로그에 바로 올립니다',
  'Publishing sends the post to your hosted blog and cross-posts the social variants. Start a plan to go live.':
    '발행하면 블로그에 글이 올라가고 소셜 버전도 함께 게시됩니다. 플랜을 시작하면 사용할 수 있어요.',

  /* ── home: agent insight ─────────────────────────────────────────────── */
  'Agent insight': '에이전트 제안',
  'Review plan': '플랜 검토',
  'Build the cluster': '클러스터 만들기',
  'Finding related searches…': '연관 검색어를 찾는 중…',
  'I need your site profile before I can plan a cluster.': '클러스터를 계획하려면 사이트 프로필이 먼저 필요합니다.',
  'An active plan is required to generate content.': '콘텐츠를 생성하려면 활성 플랜이 필요합니다.',
  'Couldn’t find enough related searches to cluster around this one.': '이 주제로 묶을 만한 연관 검색어를 충분히 찾지 못했습니다.',
  'Something went wrong. Try again.': '문제가 발생했습니다. 다시 시도해 주세요.',
  'Generation failed — nothing was written.': '생성에 실패했습니다. 작성된 글은 없어요.',

  /* ── home: pipeline table ────────────────────────────────────────────── */
  'Content pipeline': '콘텐츠 파이프라인',
  'View all →': '전체 보기 →',
  'Post': '글',
  'Target keyword': '타깃 키워드',
  'Words': '분량',
  'Status': '상태',
  'Schedule': '일정',
  'Nothing here yet.': '아직 아무것도 없습니다.',
  'Recent': '최근',
  'Scheduled': '예약됨',
  'locked': '잠김',
  'Published': '발행됨',
  'Publishing|status': '발행 중',
  'Live': '게시됨',
  'Drafting': '집필 중',
  'Failed': '실패',
  'Preview': '미리보기',

  /* ── home: queue a topic ─────────────────────────────────────────────── */
  'Grove suggests · from your strategy & live SERP': 'grove 추천 · 전략과 실시간 검색 결과 기반',
  'Couldn’t generate suggestions — build the site profile first.': '추천을 만들지 못했습니다. 사이트 프로필을 먼저 만들어 주세요.',
  'Open the writing desk →': '글쓰기 화면 열기 →',
  'Queue topic': '주제 등록',
  'Suggest': '추천받기',
  'Thinking…': '생각하는 중…',

  /* ── post row ────────────────────────────────────────────────────────── */
  'Publishes': '발행 예정',
  'View ↗': '보기 ↗',
  'Approve': '승인',
  'Re-run check': '검사 다시 실행',
  'Retry': '다시 시도',
  'Retrying…': '다시 시도하는 중…',
  'Regenerate': '다시 생성',
  'Delete': '삭제',
  'Unknown error': '알 수 없는 오류',
  'Crawling your site…': '사이트를 살펴보는 중…',
  'Searching the web…': '웹을 검색하는 중…',
  'Picking an angle…': '관점을 정하는 중…',
  'Drafting the article…': '초안을 쓰는 중…',
  'Saving draft…': '초안을 저장하는 중…',
  'Finding cover image…': '커버 이미지를 찾는 중…',
  'Gathering sources…': '자료를 모으는 중…',
  'Researching live SERP…': '실시간 검색 결과를 조사하는 중…',
  'Researching live SERP': '실시간 검색 결과 조사',
  'Working…': '작업 중…',
  'Queued': '대기 중',
  'Delete this post?': '이 글을 삭제할까요?',
  'Rewrite this article from scratch? This replaces the current draft.': '이 글을 처음부터 다시 쓸까요? 현재 초안은 대체됩니다.',

  /* ── ghost pipeline (pre-plan preview) ───────────────────────────────── */
  'These are real topics grove found for your site. Start a plan and it researches, drafts & publishes them for you.':
    'grove가 이 사이트를 보고 실제로 찾아낸 주제입니다. 플랜을 시작하면 조사, 집필, 발행까지 대신합니다.',
  'Unlock autopilot →': '자동 발행 시작하기 →',
  'Researching': '조사 중',
  'Quality gate': '품질 검사',
  'Ready to publish': '발행 준비 완료',

  /* ── agent brief (dashboard home + weekly digest) ────────────────────── */
  'No articles yet. Queue a topic below and I get to work immediately — research, draft, quality check, publish.':
    '아직 발행한 글이 없습니다. 아래에서 주제를 등록하면 바로 조사, 집필, 품질 검사, 발행까지 진행할게요.',
  'I\'m drafting your first article right now.': '지금 첫 번째 글을 쓰고 있습니다.',
  'I\'m drafting your first {n} articles right now.': '지금 첫 글 {n}편을 쓰고 있습니다.',
  '1 draft is ready for your review.': '초안 1편이 검토를 기다리고 있어요.',
  '{n} drafts are ready for your review.': '초안 {n}편이 검토를 기다리고 있어요.',
  'First publish is scheduled — readers incoming.': '첫 발행이 예약되어 있습니다. 곧 독자가 들어와요.',
  'I published 1 new article this week.': '이번 주에 새 글 1편을 발행했습니다.',
  'I published {n} new articles this week.': '이번 주에 새 글 {n}편을 발행했습니다.',
  'No new articles went out this week.': '이번 주에는 새로 발행한 글이 없습니다.',
  '{n} reads — up {pct}% on last week.': '조회 {n}회로 지난주보다 {pct}% 늘었습니다.',
  '{n} reads — down {pct}% from last week.': '조회 {n}회로 지난주보다 {pct}% 줄었습니다.',
  '{n} reads — steady with last week.': '조회 {n}회로 지난주와 비슷합니다.',
  '{n} reads — your first readers.': '조회 {n}회 — 첫 독자가 들어왔습니다.',
  '{n} of them clicked through to {host}.': '그중 {n}명이 {host}으로 이동했습니다.',
  'Search engines drove {pct}% of readers.': '독자의 {pct}%가 검색을 통해 들어왔습니다.',
  'Best performer: “{title}” ({n} reads).': '가장 잘 읽힌 글: “{title}” (조회 {n}회).',
  'No reads recorded this week yet — search traffic usually takes a few weeks to compound after publishing.':
    '이번 주 조회는 아직 없습니다. 검색 유입은 보통 발행 후 몇 주에 걸쳐 쌓입니다.',
  '1 article in the works.': '글 1편을 작업 중입니다.',
  '{n} articles in the works.': '글 {n}편을 작업 중입니다.',
  'Review 1 waiting draft →': '대기 중인 초안 1편 검토하기 →',
  'Review {n} waiting drafts →': '대기 중인 초안 {n}편 검토하기 →',

  /* ── dashboard home ──────────────────────────────────────────────────── */
  'Overview': '개요',
  'Good morning': '좋은 아침입니다',
  'Good afternoon': '안녕하세요',
  'Good evening': '좋은 저녁입니다',
  'Your agent is running. Queue a topic and the pipeline starts immediately.':
    '에이전트가 작동 중입니다. 주제를 등록하면 파이프라인이 바로 시작돼요.',
  'Publishing calendar': '발행 캘린더',
  'When each post goes live, and where it is now': '각 글이 언제 나가고 지금 어디까지 왔는지',
  'Open calendar →': '캘린더 열기 →',
  'Your marketing agent': '내 마케팅 에이전트',
  'Working on now': '지금 작업 중',
  'Cross-post queue': '크로스포스팅 대기열',
  'One brief, every channel': '하나의 원고, 모든 채널로',
  'Connect channels →': '채널 연결하기 →',
  'Top queries': '주요 검색어',
  'Connect Search Console →': 'Search Console 연결하기 →',
  'Recent activity': '최근 활동',
  'Search clicks': '검색 클릭',
  'Total reads': '전체 조회',
  'Posts published': '발행한 글',
  'In pipeline': '파이프라인',
  'Awaiting review': '검토 대기',
  'Planned post': '예정된 글',
  'Draft': '초안',
  'Planned': '예정',
  'Review': '검토',
  'Fix': '해결하기',
  'Hold': '보류',
  'Blog post': '블로그 글',
  'X thread': 'X 스레드',
  'Dry run': '테스트 실행',
  'Off': '꺼짐',
  'Next in the queue': '다음 순서',
  'All caught up': '모두 처리했습니다',
  'No drafts in flight right now': '지금 작업 중인 초안이 없습니다',
  'Drafting in your voice': '브랜드 목소리로 집필 중',
  'Approve to let autopilot publish them': '승인하면 자동으로 발행됩니다',
  'The last share failed — check the connection': '마지막 공유가 실패했습니다. 연결을 확인해 주세요',
  'Your agent is ready — queue a topic to begin': '에이전트가 준비됐습니다. 주제를 등록해 시작하세요',
  'I’m working through your plan — researching, drafting, and holding finished drafts for your sign-off.':
    '계획대로 진행 중입니다. 조사하고, 초안을 쓰고, 완성된 글은 승인해 주실 때까지 보관해 둘게요.',
  'Ready to go. Queue your first topic (or flip on autopilot) and I’ll start researching and drafting right away.':
    '준비됐습니다. 첫 주제를 등록하거나 자동 발행을 켜주시면 바로 조사와 집필을 시작할게요.',
  'just now': '방금',
  'Yesterday': '어제',
  '{n} min ago': '{n}분 전',
  '1 hour ago': '1시간 전',
  '{n} hours ago': '{n}시간 전',
  '{n}d ago': '{n}일 전',
  'in {n}h': '{n}시간 후',
  'now': '지금',

  /* ── nav section heads ───────────────────────────────────────────────── */
  'Create': '만들기',
  'Publish': '발행',
  'Brand': '브랜드',

  /* ── analytics ───────────────────────────────────────────────────────── */
  'Export': '내보내기',
  'Performance report': '성과 리포트',
  'Example of what this report looks like once your blog is compounding.': '블로그가 자리를 잡으면 이런 리포트가 나옵니다.',
  'These are not your numbers.': '실제 데이터가 아닌 예시입니다.',
  'No performance data yet. Connect Search Console and publish your first articles — measurements land here as they come in.':
    '아직 성과 데이터가 없습니다. Search Console을 연결하고 첫 글을 발행하면 수치가 이곳에 쌓입니다.',
  'Nothing measured yet · connect Google to start': '측정된 데이터가 없습니다 · Google을 연결해 시작하세요',
  'Whole-site traffic': '사이트 전체 트래픽',
  'Pages by traffic': '트래픽 기준 페이지',
  'Page': '페이지',
  'Views': '조회수',
  'Users': '사용자',
  'Avg. time': '평균 체류시간',
  'Events': '이벤트',
  'Clicks & impressions from Google + answer engines': 'Google과 AI 검색에서의 클릭과 노출',
  'Clicks': '클릭',
  'Impressions': '노출',
  'Avg. CTR': '평균 CTR',
  'Avg. pos': '평균 순위',
  'Avg. position': '평균 순위',
  'CTR': 'CTR',
  'Organic clicks': '자연 유입 클릭',
  'AI referrals': 'AI 유입',
  'AI citations': 'AI 인용',
  'Answer engines': 'AI 검색 엔진',
  'Search Console hasn’t reported any days yet.': 'Search Console이 아직 데이터를 보내지 않았습니다.',
  'Your clicks and impressions will plot here.': '클릭과 노출이 이곳에 그려집니다.',
  'Where the clicks came from': '클릭이 들어온 경로',
  'Article performance': '글별 성과',
  'Top performing content': '성과가 좋은 콘텐츠',
  '1 published article': '발행한 글 1편',
  '{n} published articles': '발행한 글 {n}편',
  'Sample data': '예시 데이터',
  'Nothing published yet': '아직 발행한 글이 없습니다',
  'No published articles yet — they’ll appear here as the pipeline ships them.':
    '아직 발행한 글이 없습니다. 파이프라인이 글을 내보내면 이곳에 표시됩니다.',
  'Keyword positions on Google': 'Google 키워드 순위',
  'From a click to a signup': '클릭에서 가입까지',

  /* ── pipeline page ───────────────────────────────────────────────────── */
  'Next publish': '다음 발행',
  'Verify domain →': '도메인 인증하기 →',
  'Your marketing agent · last 7 days': '내 마케팅 에이전트 · 최근 7일',
  'No posts yet. Queue a topic above — the pipeline runs immediately.':
    '아직 글이 없습니다. 위에서 주제를 등록하면 파이프라인이 바로 실행됩니다.',
  'Why is this waiting for you?': '왜 검토가 필요한가요?',
  'A draft publishes on its own only when both gates pass:': '두 가지 관문을 모두 통과해야 자동으로 발행됩니다:',
  'In flight': '진행 중',
  'Needs your review': '검토 필요',
  'Needs attention': '확인 필요',
  'Site clicks': '사이트 클릭',
  'From search': '검색 유입',
  'AI-search ready': 'AI 검색 대응',
  'Waiting on you': '검토 대기',

  /* ── strategy ────────────────────────────────────────────────────────── */
  'the monthly plan your agent works from': '에이전트가 따라 움직이는 이번 달 계획',
  'North star': '핵심 목표',
  'Open the pipeline': '파이프라인 열기',
  'Edit goals': '목표 수정',
  'Objective & key results': '목표와 핵심 결과',
  'Connect a domain first.': '먼저 도메인을 연결해 주세요.',
  'Planned this month': '이번 달 계획',
  'Content pillars': '콘텐츠 축',
  'Estimated output': '예상 발행량',
  'Live SERP research': '실시간 검색 결과 조사',
  'Writer': '작가',
  'Manager': '관리자',
  'Crawls search results & competitor posts to find the ranking gaps worth taking.':
    '검색 결과와 경쟁 콘텐츠를 훑어 노려볼 만한 빈틈을 찾습니다.',
  'Drafts every post in your brand voice, structured for the target keyword.':
    '타깃 키워드에 맞춰 브랜드 목소리로 모든 글을 씁니다.',
  'Scores each draft 0–100 on strategy fit & craft, and gates publish.':
    '전략 적합도와 완성도를 0–100으로 채점하고 발행 여부를 결정합니다.',
  'Reads first-party events to grade the plan and tune next month.':
    '자체 수집한 지표로 계획을 평가하고 다음 달을 조정합니다.',
  'Nothing new ships this week — existing posts keep earning.':
    '이번 주에 새로 나가는 글은 없습니다. 기존 글이 계속 일합니다.',

  /* ── strategy: the six-step tracker (StrategySteps / StepPanel) ──────── */
  'How your plan is built': '계획이 만들어지는 과정',
  'Six steps from your site to a publishing calendar. Click any step to see what it produced.':
    '사이트에서 발행 일정까지 여섯 단계. 단계를 누르면 그 단계의 결과가 보입니다.',
  'Your move': '지금 하실 일',
  'step {n}': '{n}단계',
  'Step {n} of 6': '6단계 중 {n}단계',
  'In progress': '진행 중',
  'Needs you': '확인 필요',
  'Up next': '다음 순서',
  'Running now': '지금 진행 중',
  'Not started': '시작 전',
  'Waiting on you|step': '확인이 필요해요',
  // step names — short (stepper, rail) and full (panel heading)
  'Your business': '내 비즈니스',
  'Read your business': '비즈니스 파악',
  'grove reads your site and notes what you sell, who it is for and what sets it apart.':
    'grove가 사이트를 읽고 무엇을 파는지, 누구를 위한 것인지, 무엇이 다른지 정리합니다.',
  'Your customers': '내 고객',
  'Profile your customers': '고객 프로필 파악',
  'From your answers and your site, grove sketches the reader every article is written for.':
    '답변과 사이트를 바탕으로 모든 글이 향할 독자를 그립니다.',
  'Keyword ideas': '키워드 아이디어',
  'Brainstorm what they search': '고객이 검색할 말 찾기',
  'grove lists the phrases those customers would actually type into a search engine.':
    '그 고객이 검색창에 실제로 입력할 만한 문구를 모읍니다.',
  'Score keywords': '키워드 평가',
  'Pick the keywords worth chasing': '노려볼 키워드 고르기',
  'Each phrase is weighed on how many people search it against how hard it is to rank, and only the best are kept.':
    '문구마다 검색량과 상위 노출 난이도를 견주어 가장 유망한 것만 남깁니다.',
  'Clusters': '클러스터',
  'Build keyword clusters': '키워드 클러스터 만들기',
  'The keepers are grouped into clusters, so every article backs up the others and the site earns authority on the whole topic.':
    '남은 키워드를 클러스터로 묶습니다. 글끼리 서로를 받쳐 주어 주제 전체에서 신뢰도를 쌓게 됩니다.',
  'Write & schedule': '작성과 일정',
  'Write and schedule the content': '콘텐츠 작성과 발행 일정',
  'One article per keyword: drafted in your voice, checked by the manager, published on the calendar.':
    '키워드마다 글 한 편. 브랜드 목소리로 쓰고, 관리자가 검토하고, 일정에 맞춰 발행합니다.',
  // headline — where things stand
  'Verify your domain and grove starts reading it.': '도메인을 인증하면 grove가 사이트를 읽기 시작합니다.',
  'Five quick questions, then grove profiles your customers.': '짧은 질문 다섯 개에 답하면 grove가 고객 프로필을 그립니다.',
  '{month}’s plan has run its course. {next} hasn’t been researched yet.':
    '{month} 계획은 끝났습니다. {next} 계획은 아직 조사하지 않았어요.',
  'grove is researching what your customers search for.': 'grove가 고객이 무엇을 검색하는지 조사하고 있어요.',
  'Every article planned for {month} is live. Next month’s plan builds itself.':
    '{month}에 계획한 글이 모두 발행되었습니다. 다음 달 계획은 자동으로 만들어져요.',
  'Step 6 of 6 — grove is writing and publishing {month}’s articles.':
    '6단계 중 6단계 — grove가 {month} 글을 쓰고 발행하고 있어요.',
  'Step {n} of 6 — {title}.': '6단계 중 {n}단계 — {title}.',
  // your move
  'Verify your domain': '도메인 인증',
  'A DNS record or a file upload proves it’s yours. grove reads the site right after.':
    'DNS 레코드나 파일 업로드로 소유를 증명하면 grove가 바로 사이트를 읽습니다.',
  'Verify domain': '도메인 인증하기',
  'Answer 5 questions': '5가지 질문에 답하기',
  'Who your customers are and what the blog should do for you — about two minutes.':
    '고객이 누구인지, 블로그가 무엇을 해야 하는지 — 2분 정도 걸립니다.',
  'Build this month’s plan': '이번 달 계획 만들기',
  'Your answers are in. The strategist takes about a minute, and retries on its own every hour.':
    '답변은 들어왔습니다. 전략가가 1분 정도 걸리고, 매시간 알아서 다시 시도합니다.',
  'Build the plan now →': '지금 계획 만들기 →',
  'Build this month’s plan →': '이번 달 계획 만들기 →',
  'Planning your month…': '이번 달 계획을 세우는 중…',
  'Rebuild this month’s plan': '이번 달 계획 다시 만들기',
  'Rebuild the plan now →': '지금 계획 다시 만들기 →',
  'The plan below is {month}’s. This usually rebuilds itself within the hour; build it now if you’d rather not wait.':
    '아래 계획은 {month} 것입니다. 보통 한 시간 안에 알아서 다시 만들어지지만, 기다리기 싫다면 지금 만드세요.',
  'The plan below was built before grove researched this site’s search demand, so steps 3–5 have nothing behind them. Rebuilding plans it from measured keywords. This happens on its own within a day; build it now if you’d rather not wait.':
    '아래 계획은 grove가 이 사이트의 검색 수요를 조사하기 전에 만들어져서, 3~5단계에 근거가 없습니다. 다시 만들면 실제로 측정한 키워드에서 계획을 세웁니다. 하루 안에 알아서 처리되지만, 기다리기 싫다면 지금 만드세요.',
  'The plan below was built before grove diagnosed what is holding this site back, and it planned fewer posts than your cadence when demand looked thin. Rebuilding diagnoses first and researches wider to fill the month. This happens on its own within a day; build it now if you’d rather not wait.': '아래 플랜은 grove가 이 사이트의 성장을 막는 원인을 진단하기 전에 만들어졌고, 수요가 적어 보이면 발행 주기보다 적은 글만 계획했어요. 다시 만들면 먼저 진단하고 더 넓게 조사해 이번 달을 채웁니다. 하루 안에 자동으로 진행되며, 기다리기 싫다면 지금 만들 수 있어요.',
  'The plan below was built before grove profiled your customers, so it has no reader profile behind it. Rebuilding plans it from one. This happens on its own within a day; build it now if you’d rather not wait.':
    '아래 계획은 grove가 고객을 분석하기 전에 만들어져서, 독자 프로필이 없습니다. 다시 만들면 프로필을 바탕으로 계획을 세웁니다. 하루 안에 알아서 처리되지만, 기다리기 싫다면 지금 만드세요.',
  'This plan predates grove’s keyword research — a rebuild plans it from measured demand.':
    '이 계획은 grove의 키워드 조사보다 앞서 만들어졌습니다. 다시 만들면 측정된 수요에서 계획을 세웁니다.',
  'Check your publication language': '발행 언어를 확인하세요',
  'This plan isn’t written in the language this site is set to publish in. grove won’t guess which is right — set the language on Brand voice, then rebuild the plan if you change it.':
    '이 계획은 이 사이트에 설정된 발행 언어로 쓰여 있지 않습니다. grove는 어느 쪽이 맞는지 추측하지 않습니다. 브랜드 보이스에서 언어를 설정하고, 바꿨다면 계획을 다시 만드세요.',
  'Open Brand voice': '브랜드 보이스 열기',
  'Review 1 draft': '초안 1편 검토',
  'Review {n} drafts': '초안 {n}편 검토',
  'They publish as soon as you approve them.': '승인하는 즉시 발행됩니다.',
  'Nothing needed from you': '지금 하실 일은 없어요',
  'grove publishes on schedule. Next article:': 'grove가 일정대로 발행합니다. 다음 글:',
  'grove publishes on schedule and reports back here.': 'grove가 일정대로 발행하고 결과를 여기에 보고합니다.',
  'Change the plan in chat': '대화로 계획 수정',
  // rail summaries
  'Inferred from your site': '사이트에서 추정',
  '1 starting term': '출발 용어 1개',
  '{n} starting terms': '출발 용어 {n}개',
  '{n} phrases found': '문구 {n}개 발견',
  '1 keyword kept': '키워드 1개 선정',
  '{n} keywords kept': '키워드 {n}개 선정',
  '1 cluster': '클러스터 1개',
  '{n} clusters': '클러스터 {n}개',
  '{live} of {total} live': '{total}편 중 {live}편 발행',
  // panels
  'Starts after step {n}.': '{n}단계가 끝나면 시작됩니다.',
  'grove is working on this now.': 'grove가 지금 이 단계를 진행하고 있어요.',
  'Not started yet.': '아직 시작하지 않았습니다.',
  'Found': '확인됨',
  'What you sell': '판매하는 것',
  'What sets you apart': '차별점',
  '1 page read': '1페이지 읽음',
  '{n} pages read': '{n}페이지 읽음',
  'Who you asked us to write for': '글을 써 달라고 하신 대상',
  'Who your site speaks to': '사이트가 말을 거는 대상',
  'What the blog must do': '블로그의 역할',
  'The number to move': '움직일 지표',
  'The reader of each pillar': '콘텐츠 축별 독자',
  'Nothing on file yet.': '아직 기록이 없습니다.',
  'Your answers outrank what the crawl inferred whenever the two disagree.':
    '둘이 다를 때는 크롤링 추정보다 직접 답하신 내용이 우선합니다.',
  'Where the research starts': '조사의 출발점',
  'grove asks the search engine what people type after each of these, in {lang}, and keeps the suggestions in the order searchers use them. The brand name is left out on purpose: nobody searches for a product they have not heard of.':
    'grove는 이 용어들 뒤에 사람들이 무엇을 이어서 입력하는지 검색엔진에 {lang}로 물어보고, 검색되는 순서 그대로 제안을 보관합니다. 브랜드명은 일부러 뺍니다. 들어 본 적 없는 제품을 검색하는 사람은 없으니까요.',
  'English': '영어',
  'Korean': '한국어',
  'Spanish': '스페인어',
  'Chinese': '중국어',
  'Informational': '정보형',
  'Commercial': '상업형',
  'Transactional': '거래형',
  'Navigational': '탐색형',
  'The plan has no target keywords yet.': '계획에 아직 타깃 키워드가 없습니다.',
  'Keyword': '키워드',
  'Intent': '의도',
  'Searches / mo': '월 검색량',
  'KD': 'KD',
  'Article': '글',
  'Ranked by live search demand — the order a search engine suggests them in. One keyword per article, so two pages never compete for the same query.':
    '실시간 검색 수요, 즉 검색엔진이 제안하는 순서로 정렬했습니다. 글 한 편에 키워드 하나씩이라 두 페이지가 같은 검색어를 두고 경쟁하지 않습니다.',
  // step 2 — the inferred customer profile (lib/strategy/icp.ts)
  'Who grove found on the other side': 'grove가 찾아낸 반대편의 사람',
  'Their words for the problem': '문제를 부르는 그들의 말',
  'What hurts today': '지금 아픈 것',
  'What makes them start searching': '검색을 시작하게 만드는 계기',
  'What holds them back': '망설이게 하는 것',
  'Inferred from your site, in the reader’s register rather than the brand’s — people search in their own words, usually before they know a product category exists. Your answers outrank it wherever the two disagree.':
    '사이트에서 추론하되 브랜드의 말투가 아니라 독자의 말투로 정리했습니다. 사람들은 제품 카테고리가 있는 줄도 모를 때 자기 말로 검색하니까요. 둘이 다를 때는 직접 답하신 내용이 우선합니다.',
  // step 3 — what the research turned up
  'Google suggestions': 'Google 자동완성',
  'Search Console': 'Search Console',
  'Related searches': '연관 검색어',
  'Added by hand': '직접 추가',
  'No head terms yet — they come from what your customers call the problem.': '아직 핵심 용어가 없습니다. 고객이 문제를 부르는 말에서 뽑아냅니다.',
  'What the research turned up': '조사에서 나온 것',
  'phrases people actually search': '개의 실제 검색 문구',
  '{n}/mo': '월 {n}',
  'Each head term is expanded into the phrases people search around it, in {lang}, with monthly search volume from DataForSEO. The brand name is left out on purpose: nobody searches for a product they have not heard of.':
    '핵심 용어마다 사람들이 주변에서 검색하는 문구로 {lang} 기준 확장하고, 월 검색량은 DataForSEO에서 가져옵니다. 브랜드명은 일부러 뺍니다. 들어 본 적 없는 제품을 검색하는 사람은 없으니까요.',
  // step 4 — scoring
  'kept, out of {n} considered': '개 선정 · 검토한 문구 {n}개 중',
  'keywords kept': '개 키워드 선정',
  'Screened at KD ≤ {n} — what a site this age can win': 'KD {n} 이하로 걸렀습니다 — 이 연차의 사이트가 이길 수 있는 범위',
  'Est. reach': '예상 도달',
  'Searches per month and keyword difficulty (KD, 0–100) are measured by DataForSEO. Est. reach is the searches grove expects to actually win: volume × the chance a site this age ranks for it. One primary keyword per article, so two pages never compete for the same query.':
    '월 검색량과 키워드 난이도(KD, 0–100)는 DataForSEO가 측정한 값입니다. 예상 도달은 grove가 실제로 가져올 수 있다고 보는 검색량으로, 검색량 × 이 연차의 사이트가 순위에 오를 확률입니다. 글 한 편에 주 키워드 하나씩이라 두 페이지가 같은 검색어를 두고 경쟁하지 않습니다.',
  // step 5 — clusters per article
  '1 phrase': '문구 1개',
  '{n} phrases': '문구 {n}개',
  'One cluster is one article: the phrase it targets plus the near-variants the same page can rank for. The number is the whole cluster’s monthly searches — what the article is really worth — gated by the target’s difficulty, never the average.':
    '클러스터 하나가 글 한 편입니다. 노리는 문구와, 같은 페이지가 함께 오를 수 있는 유사 문구들이죠. 숫자는 클러스터 전체의 월 검색량, 즉 그 글이 실제로 가져올 수 있는 크기이며, 평균이 아니라 타깃 문구의 난이도로 가릅니다.',
  '{kept} kept of {n}': '{n}개 중 {kept}개 선정',
  'No clusters yet.': '아직 클러스터가 없습니다.',
  '1 article': '글 1편',
  '{n} articles': '글 {n}편',
  'A cluster is one topic seen from several searches. Articles in it link to each other, which is how a new site earns authority faster than one-off posts can.':
    '클러스터는 여러 검색어로 바라본 하나의 주제입니다. 안의 글들이 서로 링크되어, 낱개 글보다 훨씬 빨리 새 사이트의 신뢰도를 쌓습니다.',
  'of {n} articles live': '/ {n}편 발행 완료',
  'Next article': '다음 글',
  'Everything planned is live': '계획한 글이 모두 발행되었습니다',
  'How each article gets made': '글 한 편이 만들어지는 과정',
  'Watch it run in the pipeline': '파이프라인에서 진행 보기',

  /* ── calendar ────────────────────────────────────────────────────────── */
  'Reschedule': '일정 변경',
  'Cancel': '취소',
  'Nothing scheduled this day.': '이 날짜에 예정된 글이 없습니다.',
  'Schedule a draft here:': '이 날짜에 초안 예약하기:',
  'Pick a day above, then choose a time to schedule.': '위에서 날짜를 고른 뒤 시간을 선택하세요.',
  'Save': '저장',
  'Saving…': '저장 중…',
  'Scheduling…': '예약하는 중…',

  /* ── writing desk ────────────────────────────────────────────────────── */
  'Start a draft': '초안 시작하기',
  'Blank page': '빈 페이지',
  'Idea studio': '아이디어 스튜디오',
  'SEO set': 'SEO 세트',
  'Give a seed term — grove drafts one focused page per real search, into your pipeline.':
    '키워드를 하나 주시면 실제 검색어마다 한 페이지씩 만들어 파이프라인에 넣습니다.',
  'Number of pages': '페이지 수',
  'Dismiss': '닫기',
  'Hide this — the draft stays in your pipeline': '숨기기 — 초안은 파이프라인에 그대로 남습니다',
  'A problem customers keep hitting': '고객이 반복해서 겪는 문제',
  'A question I get asked a lot': '자주 받는 질문',
  'Us vs. the alternative': '우리와 대안 비교',
  'A mistake beginners make': '초보자가 흔히 하는 실수',
  'Behind the scenes': '비하인드 스토리',
  'A strong opinion I hold': '확고한 내 생각',
  'Could not start that draft. Try again.': '초안을 시작하지 못했습니다. 다시 시도해 주세요.',
  'Generate ideas': '아이디어 만들기',
  'More ideas': '더 보기',
  'What\'s on your mind? (optional)': '어떤 이야기를 쓰고 싶으세요? (선택)',
  'In the pipeline': '파이프라인에서 작업 중',
  'On the page': '편집기에 열림',
  'Draft ready': '초안 완료',

  /* ── brand voice ─────────────────────────────────────────────────────── */
  'the context grove writes from': 'grove가 글을 쓸 때 참고하는 맥락',
  'Context grove uses for every article. The more accurate, the more on-brand the writing.':
    'grove가 모든 글에서 참고하는 정보입니다. 정확할수록 브랜드에 맞는 글이 나옵니다.',
  'No profile yet.': '아직 프로필이 없습니다.',
  'Crawl my site': '내 사이트 분석하기',
  'Language': '언어',
  'Products & services': '제품 및 서비스',
  'Target audience': '타깃 독자',
  'Value props': '핵심 가치',
  'Tone': '톤',
  'Vocabulary': '자주 쓰는 표현',
  'Sources': '참고 소스',
  'What grove reads before writing': 'grove가 글을 쓰기 전에 읽는 것',
  'No pages recorded': '기록된 페이지가 없습니다',
  'Synced': '동기화됨',
  'Business profile': '비즈니스 프로필',
  'Not connected': '연결되지 않음',

  /* ── published + feedback ────────────────────────────────────────────── */
  'Nothing published yet.': '아직 발행한 글이 없습니다.',
  'everything that’s live on your blog': '블로그에 게시된 모든 글',
  'Tell us the truth': '솔직하게 알려주세요',
  'Praise, shortcomings, or a complaint — it all reaches the owner': '칭찬이든 아쉬운 점이든 불만이든, 모두 운영자에게 전달됩니다',
  'Seen by the owner': '운영자가 확인함',

  /* ── draft review screen ─────────────────────────────────────────────── */
  'Reviewing draft': '초안 검토',
  'Pipeline timeline': '파이프라인 진행 기록',
  'Generation failed.': '생성에 실패했습니다.',
  'Built to rank on Google and get quoted by AI — written in your voice.':
    'Google 상위 노출과 AI 인용을 노리고, 브랜드 목소리로 썼습니다.',
  'Worth a look': '살펴볼 점',
  'AI-search readiness': 'AI 검색 대응도',
  'How ready this article is to be quoted by ChatGPT, Perplexity & Google AI Overviews.':
    'ChatGPT, Perplexity, Google AI 개요가 이 글을 인용할 준비가 얼마나 되었는지 보여줍니다.',
  'What’s ranking for this topic': '이 주제에서 상위에 오른 글',
  'Consensus subtopics from live top-ranking pages.': '상위 노출 페이지들이 공통으로 다루는 소주제입니다.',
  'Sources cited': '인용한 출처',
  'Manager quality score': '관리자 품질 점수',
  'Approved by the manager agent': '관리자 에이전트가 승인했습니다',
  'Sent back for rewrite': '재작성으로 돌려보냈습니다',
  'Rejected — routed to your review': '반려되어 검토로 넘어갔습니다',
  'Planned for': '예정일',

  /* ── upsell copy ─────────────────────────────────────────────────────── */
  'Your plan runs the full pipeline — live SERP research, on-brand drafting, a quality gate, and auto-publish to your blog. Start a plan to queue this topic.':
    '플랜을 시작하면 실시간 검색 조사, 브랜드 목소리 집필, 품질 검사, 블로그 자동 발행까지 전 과정이 돌아갑니다. 이 주제를 등록하려면 플랜을 시작하세요.',
  'grove drafts in your voice, adds internal links, and holds the result for your sign-off. Pick a plan to write your first one.':
    'grove가 브랜드 목소리로 쓰고, 내부 링크를 넣고, 승인해 주실 때까지 보관합니다. 플랜을 선택하면 첫 글을 쓸 수 있어요.',
  'grove plans a keyword set from live search demand and generates a page for each. Start a plan to build the set.':
    'grove가 실제 검색 수요에서 키워드 세트를 짜고 각각의 페이지를 만듭니다. 플랜을 시작하면 세트를 만들 수 있어요.',
  'Ask it to fix weak titles, build content clusters, or explain your numbers — and it executes. Start a plan to hand it the reins.':
    '약한 제목을 고치고, 콘텐츠 클러스터를 만들고, 수치를 설명해 달라고 하면 실제로 실행합니다. 플랜을 시작하고 맡겨보세요.',
  'grove revises the passage in your brand voice while keeping the rest intact. Start a plan to edit with AI.':
    'grove가 나머지는 그대로 두고 해당 문단만 브랜드 목소리로 다시 씁니다. 플랜을 시작하면 AI 편집을 쓸 수 있어요.',
  'LinkedIn': 'LinkedIn',

  /* ── embed page ──────────────────────────────────────────────────────── */
  'your blog, everywhere': '어디에나 놓는 내 블로그',
  'Your domain carries the SEO. Embeds are optional on top — they just show posts inside pages you already have.':
    'SEO는 내 도메인이 가져갑니다. 임베드는 그 위의 선택 사항으로, 이미 있는 페이지 안에 글을 보여줄 뿐입니다.',
  'Step 1 · Own the SEO': '1단계 · SEO를 내 것으로',
  'Step 3 · Make it yours': '3단계 · 내 스타일로',
  'Not needed': '필요 없음',
  'Connected': '연결됨',
  'Your blog is already on your own domain': '블로그가 이미 내 도메인에 있습니다',
  'Serve the blog on your own subdomain': '내 서브도메인에서 블로그 운영하기',
  'Point a subdomain at grove — we handle pages, canonicals, sitemap and search credit. Zero code.':
    '서브도메인을 grove로 연결하면 페이지, canonical, 사이트맵, 검색 신뢰도까지 저희가 처리합니다. 코드는 필요 없어요.',
  'Brand & destination': '브랜드와 연결 대상',
  'Colors — banner, buttons & accents': '색상 — 배너, 버튼, 포인트',
  'Advanced · serve articles yourself': '고급 · 글을 직접 서빙하기',
  'I already render articles on my own site — make those pages canonical':
    '이미 내 사이트에서 글을 렌더링하고 있습니다. 그 페이지를 canonical로 지정해 주세요',
  'Setup status': '설정 상태',
  'Articles in search': '검색에 노출되는 글',
  'Subdomain': '서브도메인',
  'Full blog embed': '블로그 전체 임베드',
  'Homepage widget': '홈페이지 위젯',
  'How embeds work': '임베드 작동 방식',
  'Under the hood': '내부 동작',
  'Customization attrs': '커스터마이징 속성',

  /* ── content API (MCP) ───────────────────────────────────────────────── */
  'What your agent can do': '에이전트가 할 수 있는 일',
  'Needs write-back.': '쓰기 권한이 필요합니다.',
  'Advanced · test it by hand': '고급 · 직접 테스트하기',
  'On your site': '내 사이트에서',
  'Keep the beacon': '측정 코드는 남겨두세요',
  'Which one do I want?': '어떤 걸 골라야 하나요?',
  'No blog yet?': '아직 블로그가 없다면?',
  'Use Embed. One snippet, zero code, grove renders everything.':
    '임베드를 쓰세요. 스니펫 하나면 코드 없이 grove가 전부 렌더링합니다.',
  'Blog you like, want the posts inside it?': '마음에 드는 블로그가 있고, 그 안에 글을 넣고 싶다면?',
  'This page.': '이 페이지입니다.',
  'Nothing imported yet.': '아직 가져온 글이 없습니다.',

  /* ── weekly digest email ─────────────────────────────────────────────── */
  'Grove · weekly report': 'grove · 주간 리포트',
  'Your weekly Grove report — {host}': '{host} 주간 리포트',
  'Your weekly Grove report for {host}': '{host} 주간 grove 리포트',
  'Your Grove agent is getting started on {host}': '{host}에서 grove 에이전트가 일을 시작했습니다',
  '1 draft waiting + your weekly Grove report': '검토 대기 초안 1편 + 주간 grove 리포트',
  '{n} drafts waiting + your weekly Grove report': '검토 대기 초안 {n}편 + 주간 grove 리포트',
  '{host}: reads up {pct}% this week': '{host}: 이번 주 조회가 {pct}% 늘었습니다',
  '{host}: reads down {pct}% this week': '{host}: 이번 주 조회가 {pct}% 줄었습니다',
  'Reads this week': '이번 주 조회',
  'Clicks to your site': '사이트 클릭',
  'Published this week': '이번 주 발행',
  'steady vs last week': '지난주와 비슷',
  '▲ {pct}% vs last week': '▲ 지난주 대비 {pct}%',
  '▼ {pct}% vs last week': '▼ 지난주 대비 {pct}%',
  'your first readers': '첫 독자',
  'Review waiting drafts': '대기 중인 초안 검토하기',
  'Open your dashboard': '대시보드 열기',
  'Top post this week': '이번 주 최고 성과 글',
  'Top post: “{title}” — {n} reads': '최고 성과 글: “{title}” — 조회 {n}회',
  '“{title}” — {n} reads': '“{title}” — 조회 {n}회',
  'Don\'t want these? Turn off the weekly digest in your dashboard settings.':
    '받고 싶지 않으시면 대시보드 설정에서 주간 리포트를 꺼주세요.',

  /* ── social connections ──────────────────────────────────────────────── */
  'Social accounts': '소셜 계정',
  'Auto-share on publish': '발행 시 자동 공유',
  'Tokens are encrypted at rest. Disconnect any time — Grove keeps no copy after that.':
    '토큰은 암호화되어 저장됩니다. 언제든 연결을 해제할 수 있고, 해제 후에는 사본을 남기지 않습니다.',
  'Publish webhook': '발행 웹훅',
  'Remove': '삭제',
  'Connect': '연결',
  'Connecting…': '연결 중…',
  'Reconnect': '다시 연결',
  'Hide': '숨기기',
  'Reveal': '보기',
  'Connect an account or add a webhook below to enable.': '아래에서 계정을 연결하거나 웹훅을 추가하면 켤 수 있습니다.',
  'Connection cancelled.': '연결이 취소되었습니다.',
  'Connection expired or was tampered with. Try again.': '연결이 만료되었거나 변조되었습니다. 다시 시도해 주세요.',
  'Your session expired. Refresh and try again.': '세션이 만료되었습니다. 새로고침 후 다시 시도해 주세요.',
  'Enter a valid https:// URL.': '올바른 https:// 주소를 입력해 주세요.',
  'Could not clear the webhook.': '웹훅을 지우지 못했습니다.',
  'That platform isn\'t set up yet — its API keys are missing from the environment.':
    '이 플랫폼은 아직 설정되지 않았습니다. API 키가 등록되어 있지 않아요.',
  'Couldn\'t connect — the platform rejected the request. Try again.':
    '연결하지 못했습니다. 플랫폼이 요청을 거부했어요. 다시 시도해 주세요.',
  'Couldn\'t connect ({code}).': '연결하지 못했습니다 ({code}).',
  'Couldn\'t connect ({code}). Try again.': '연결하지 못했습니다 ({code}). 다시 시도해 주세요.',

  /* ── billing ─────────────────────────────────────────────────────────── */
  'Current plan': '현재 플랜',
  'CURRENT': '사용 중',
  'No active plan': '활성 플랜 없음',
  'Monthly': '월간',
  'Annual': '연간',
  'Choose plan': '플랜 선택',
  'Switch to this': '이 플랜으로 변경',
  'Redirecting…': '이동 중…',
  'Opening…': '여는 중…',
  'Something went wrong.': '문제가 발생했습니다.',
  'Payment received — your plan is being activated. It updates here within a few seconds.':
    '결제가 확인되었습니다. 플랜을 활성화하는 중이며 몇 초 안에 반영됩니다.',
  'Checkout canceled — no charge was made.': '결제가 취소되었습니다. 청구된 금액은 없습니다.',

  /* ── draft editor ────────────────────────────────────────────────────── */
  'Editing': '편집 중',
  'Edit draft': '초안 편집',
  'Discard': '되돌리기',
  'Discard your changes since the last save?': '마지막 저장 이후의 변경 사항을 되돌릴까요?',
  'Paragraph': '문단',
  'Ask grove': 'grove에게 요청',
  'Meta title': '메타 제목',
  'Meta description': '메타 설명',
  'Apply': '적용',
  'Applied to draft': '초안에 적용됨',
  'Dismissed': '적용하지 않음',
  'Untitled draft': '제목 없는 초안',
  'Select text, then ask grove to revise…': '문장을 선택한 뒤 grove에게 수정을 요청하세요…',
  'Make it punchier': '더 강렬하게',
  'Add a supporting stat': '근거 수치 추가',
  'Simplify': '쉽게 풀어쓰기',
  'Match my voice': '내 톤에 맞추기',
  'Tighten this': '군더더기 덜어내기',
  'Give the draft a title before scheduling it.': '예약하기 전에 초안 제목을 입력해 주세요.',
  'Could not save the draft — try again.': '초안을 저장하지 못했습니다. 다시 시도해 주세요.',
  'Could not update the draft — try again.': '초안을 수정하지 못했습니다. 다시 시도해 주세요.',
  'Save this draft first — then grove assist can revise a selection.':
    '먼저 초안을 저장하면 grove가 선택한 부분을 수정할 수 있습니다.',
  'Select a passage in the draft, then ask grove to revise it.': '초안에서 문단을 선택한 뒤 grove에게 수정을 요청하세요.',
  'Select a longer passage to revise.': '조금 더 긴 문단을 선택해 주세요.',
  'Add a domain first to upload images.': '이미지를 올리려면 먼저 도메인을 추가해 주세요.',
  'Could not upload that image.': '이미지를 올리지 못했습니다.',
  'Uploading your image…': '이미지를 올리는 중…',
  'Focus': '집중 모드',
  'Exit focus': '집중 모드 끄기',
  'Save draft': '초안 저장',
  'Save meta': '메타 저장',
  'Save & done': '저장하고 완료',
  'Done': '완료',

  /* ── social composer ─────────────────────────────────────────────────── */
  'Social posts': '소셜 게시물',
  'Connect an account': '계정 연결하기',
  'Sends URL, cover, and every channel’s copy to your endpoint.': '링크, 커버 이미지, 채널별 문구를 지정한 엔드포인트로 보냅니다.',
  'First line becomes the tweet; the link (23 chars on X) is appended. Over 280 is trimmed at a word break.':
    '첫 줄이 트윗이 되고 링크(X 기준 23자)가 뒤에 붙습니다. 280자를 넘으면 단어 단위로 잘립니다.',
  'Posted as-is with the article attached as a link card.': '작성한 그대로 게시되고 글은 링크 카드로 첨부됩니다.',
  'Over X’s limit — the tweet will be trimmed at a word break. Shorten the first line to control the cut.':
    'X 글자 수를 넘었습니다. 단어 단위로 잘리니 첫 줄을 줄여 잘리는 지점을 직접 정하세요.',
  'Regenerating replaces your edits. Continue?': '다시 생성하면 수정한 내용이 사라집니다. 계속할까요?',
  'Saving the copy failed — try again.': '문구를 저장하지 못했습니다. 다시 시도해 주세요.',
  'Copy saved.': '문구를 저장했습니다.',
  'Sharing failed: the request didn’t complete — try again.': '공유에 실패했습니다. 요청이 완료되지 않았어요. 다시 시도해 주세요.',
  'Save copy': '문구 저장',
  'Write social posts': '소셜 게시물 작성',
  'Regenerate all': '전체 다시 생성',
  'Writing…': '작성 중…',
  'Post now': '지금 게시',
  'Posting…': '게시하는 중…',
  'Sending…': '보내는 중…',
  'delivered': '전송됨',
  'sends when the article publishes': '글이 발행될 때 전송됩니다',

  /* ── feedback form ───────────────────────────────────────────────────── */
  'Send something else': '다른 내용 보내기',
  'How is Grove going overall?': 'grove는 전반적으로 어떠신가요?',
  'Choose one…': '하나를 선택하세요…',
  'How bad is it?': '얼마나 심각한가요?',
  'What stood out most?': '가장 좋았던 점은 무엇인가요?',
  'Which part of Grove?': 'grove의 어느 부분인가요?',
  'In your own words': '자유롭게 적어주세요',
  'Tell us what happened': '어떤 일이 있었는지 알려주세요',
  'This goes straight to Grove’s owner.': '이 내용은 grove 운영자에게 바로 전달됩니다.',
  'Credit it to': '이름 표기',
  'Your name': '이름',
  'Title & company': '직함과 회사',
  'Link to your site': '사이트 링크',
  'A one-line version': '한 줄 요약',
  'Something went wrong. Please try again.': '문제가 발생했습니다. 다시 시도해 주세요.',

  /* ── cancel / refund funnel ──────────────────────────────────────────── */
  'Request received': '요청이 접수되었습니다',
  'Never mind, keep my plan': '취소하지 않고 계속 사용하기',
  'Continue →': '계속 →',
  'What could we have done better?': '저희가 무엇을 더 잘할 수 있었을까요?',
  'Optional, but the most useful thing you can leave us.': '선택 사항이지만, 가장 도움이 되는 이야기입니다.',
  'What would bring you back?': '어떻게 하면 다시 사용하시겠어요?',
  'Confirm your refund request': '환불 요청 확인',
  'Request refund': '환불 요청',
  'Submitting…': '제출하는 중…',

  /* ── Google / Search Console ─────────────────────────────────────────── */
  'Google connected': 'Google 연결됨',
  'Connect Google': 'Google 연결',
  'Finish Google setup': 'Google 설정 마치기',
  'Checking your Search Console…': 'Search Console을 확인하는 중…',
  'One step left': '한 단계 남았습니다',
  'Add this': '아래 값을 추가하세요',
  'TXT record': 'TXT 레코드',
  'Value': '값',
  'DNS can take up to an hour.': 'DNS 반영에는 최대 한 시간이 걸립니다.',
  'Show the record again': '레코드 다시 보기',
  'I’ve added it — verify': '추가했습니다 — 확인하기',
  'Verifying…': '확인하는 중…',
  'Syncing…': '동기화 중…',
  'Refresh': '새로고침',
  'Copy': '복사',
  'Copied': '복사됨',
  'Something went wrong reaching Search Console. Try disconnecting and connecting again.':
    'Search Console에 연결하지 못했습니다. 연결을 해제한 뒤 다시 연결해 보세요.',
  'Search Console isn’t set up on this Grove instance yet.': '이 grove 인스턴스에는 Search Console이 아직 설정되지 않았습니다.',
  'DNS record not visible yet — it can take up to an hour. Try again shortly.':
    'DNS 레코드가 아직 보이지 않습니다. 최대 한 시간이 걸릴 수 있어요. 잠시 후 다시 시도해 주세요.',

  /* ── content API keys ────────────────────────────────────────────────── */
  'One key per agent': '에이전트마다 키 하나',
  'What is it for?': '어디에 쓰나요?',
  'All my sites': '내 모든 사이트',
  'Allow write-back': '쓰기 권한 허용',
  'Point it at grove': 'grove를 가리키게 하기',
  'Your keys': '내 키',
  'No keys yet.': '아직 키가 없습니다.',
  'Revoke': '폐기',
  'Create key': '키 만들기',
  'Creating…': '만드는 중…',
  'Content layer': '콘텐츠 레이어',
  'Could not create the key.': '키를 만들지 못했습니다.',
  'Could not reach grove. Try again.': 'grove에 연결하지 못했습니다. 다시 시도해 주세요.',

  /* ── embed tabs ──────────────────────────────────────────────────────── */
  'Step 2 · Show posts in your site': '2단계 · 내 사이트에 글 노출하기',
  'Copy-paste embeds': '복사해서 붙이는 임베드',
  'Full blog': '블로그 전체',
  'The whole blog, live inside /blog — search, filters, pagination, in-page reading. No code to maintain.':
    '/blog 안에서 블로그 전체가 돌아갑니다. 검색, 필터, 페이지 넘김, 페이지 내 읽기까지. 유지할 코드가 없습니다.',
  'A small teaser for your homepage: latest 3–4 posts and a "Read the blog →" link.':
    '홈페이지용 작은 미리보기: 최근 글 3~4편과 "블로그 보기 →" 링크.',
  'Visitors read in-page, so this alone won\'t get indexed — your subdomain from step 1 carries the SEO.':
    '방문자는 페이지 안에서 읽기 때문에 이것만으로는 색인되지 않습니다. SEO는 1단계의 서브도메인이 담당합니다.',
  'Set data-blog-url to wherever you mounted the full embed, or your subdomain from step 1.':
    'data-blog-url을 전체 임베드를 넣은 주소나 1단계의 서브도메인으로 설정하세요.',
  'Blog': '블로그',
  'Read the blog →': '블로그 보기 →',
  'Your latest post title lands here': '가장 최근 글 제목이 여기에 들어갑니다',
  'Featured · just now': '추천 · 방금',
  'Another recent article': '또 다른 최근 글',
  'A recent post shows up here': '최근 글이 여기에 표시됩니다',

  /* ── image studio ────────────────────────────────────────────────────── */
  'Add an image': '이미지 추가',
  'Close image tool': '이미지 도구 닫기',
  'Image source': '이미지 소스',
  'Upload': '업로드',
  'Uploading…': '업로드 중…',
  'Drop an image here, or click to choose one': '여기에 이미지를 놓거나 클릭해 선택하세요',
  'You can also paste an image, or drag one straight onto the page.': '이미지를 붙여넣거나 페이지로 바로 끌어다 놓아도 됩니다.',
  'Generate': '생성',
  'Drawing…': '그리는 중…',
  'Insert at cursor': '커서 위치에 삽입',
  'Inserted into the draft.': '초안에 삽입했습니다.',
  'Try another': '다른 이미지',
  'Could not generate an image. Try again.': '이미지를 만들지 못했습니다. 다시 시도해 주세요.',

  /* ── pillars + month calendar ────────────────────────────────────────── */
  'Add a pillar': '축 추가하기',
  'Clear focus ✕': '초점 해제 ✕',
  'Tell the strategist what else this month should cover and it reworks the plan.':
    '이번 달에 더 다뤄야 할 내용을 알려주면 전략가가 계획을 다시 짭니다.',
  'The month at a glance': '이번 달 한눈에 보기',
  'Research': '조사',

  /* ── scheduling + timeline ───────────────────────────────────────────── */
  'Publish this post': '이 글 발행하기',
  'Or pick a date and time': '또는 날짜와 시간을 고르세요',
  'Unschedule': '예약 해제',
  'Could not schedule this post.': '이 글을 예약하지 못했습니다.',
  'Could not clear the schedule.': '예약을 해제하지 못했습니다.',
  'How this was made': '어떻게 만들어졌나',
  'Waiting to start…': '시작을 기다리는 중…',
  'Crawl site': '사이트 분석',
  'Web search': '웹 검색',
  'Pick angle': '관점 선정',
  'Write article': '글 작성',
  'Cover image': '커버 이미지',
  'Show': '펼치기',
  'Planning cadence': '계획 주기',
  'Nothing scheduled in this window.': '이 기간에 예정된 글이 없습니다.',
  'Click to open the article →': '클릭하면 글이 열립니다 →',

  /* ── plan chat ───────────────────────────────────────────────────────── */
  'Talk to your strategist': '전략가와 대화하기',
  'Ask about the plan, or tell me what to change…': '계획에 대해 묻거나 바꾸고 싶은 점을 말씀해 주세요…',
  'Ask why the plan looks this way, or tell it what to change.': '왜 이런 계획인지 묻거나, 무엇을 바꿀지 알려주세요.',
  'Something went wrong — the plan is unchanged. Try again in a moment.':
    '문제가 발생했습니다. 계획은 그대로입니다. 잠시 후 다시 시도해 주세요.',
  'Hide earlier messages': '이전 메시지 숨기기',
  'Show less': '접기',
  'Show more': '더 보기',

  /* ── beta ────────────────────────────────────────────────────────────── */
  'Beta': '베타',
  'Tell us why': '이유를 알려주세요',
  'Have a beta code?': '베타 코드가 있으신가요?',
  'Redeem it →': '코드 등록하기 →',
  'Redeem a beta code': '베타 코드 등록',
  'Redeem': '등록',
  'Checking…': '확인하는 중…',
  'Beta codes give you a free run of Grove — no card, nothing to cancel.':
    '베타 코드로 grove를 무료로 사용해 보세요. 카드도, 해지할 것도 없습니다.',
  'That code could not be redeemed.': '이 코드는 등록할 수 없습니다.',

  /* ── embed forms ─────────────────────────────────────────────────────── */
  'Use': '사용',
  'Your blog is live at': '블로그 주소',
  'Check again': '다시 확인',
  'Enter a hostname first': '먼저 호스트명을 입력해 주세요',
  'Copy value': '값 복사',
  'Powered by your brand': '내 브랜드로 제공',
  'Try your product': '제품 사용해 보기',
  'Visit →': '바로가기 →',
  'Reset to crawled colors': '분석된 색상으로 되돌리기',
  'Save colors': '색상 저장',
  'Using your custom colors': '직접 지정한 색상을 사용 중',
  'Using colors from your site': '사이트에서 가져온 색상을 사용 중',

  /* ── misc ────────────────────────────────────────────────────────────── */
  'Add a domain first to start writing.': '글을 쓰려면 먼저 도메인을 추가해 주세요.',
  'cross-post every article to your channels': '모든 글을 내 채널에 함께 게시합니다',
  'Don’t render articles yourself? Proxy ours instead': '직접 렌더링하지 않으신다면, 저희 페이지를 프록시하세요',
  'One config block in your host and {url} serves grove’s pages from your own origin — same domain, so the SEO compounds into your apex instead of a subdomain. Set the canonical base above to {canonical} so the URLs grove emits match.':
    '호스팅 설정에 블록 하나만 추가하면 {url}이 내 도메인에서 grove 페이지를 서빙합니다. 같은 도메인이므로 SEO가 서브도메인이 아니라 대표 도메인에 쌓입니다. grove가 내보내는 URL이 일치하도록 위의 canonical 주소를 {canonical}로 설정하세요.',

  /* ── the leftovers: strings that had HTML entities in the source, or sat
        in a sentence split across elements, so the first pass never saw them ─ */
  'A feature, a price, a result…': '기능, 가격, 결과 무엇이든…',
  'Add access token': '액세스 토큰 추가',
  'Already server-rendering /blog/<slug> yourself? Point data-article-base there instead — only needed if that’s you.':
    '이미 /blog/<slug>를 직접 서버 렌더링하고 계신가요? 그렇다면 data-article-base를 그쪽으로 지정하세요. 해당되는 경우에만 필요합니다.',
  'Before you go — what\'s the main reason?': '떠나시기 전에 — 가장 큰 이유는 무엇인가요?',
  'Cancel & request a refund': '해지 및 환불 요청',
  'cancel & request a refund': '해지 및 환불 요청',
  'Copy it now — this is the only time it’s shown': '지금 복사하세요. 이 값은 지금만 표시됩니다',
  'Founder, Acme': '대표, Acme',
  'Generation is paused until the quota resets — upgrade below for more.':
    '할당량이 초기화될 때까지 생성이 중단됩니다. 더 필요하시면 아래에서 업그레이드하세요.',
  'Give grove a nudge and it\'ll suggest angles for': 'grove에 힌트를 주면 이런 관점을 제안합니다:',
  'How this month\'s plan is tracking against its targets': '이번 달 계획이 목표에 얼마나 다가갔는지',
  'If you leave this blank we\'ll quote what you wrote above, unedited.':
    '비워두시면 위에 적어주신 내용을 그대로 인용합니다.',
  'It’s a plain HTTP endpoint': '평범한 HTTP 엔드포인트입니다',
  'JSON-RPC over a single POST to': 'JSON-RPC를 다음 주소로 POST 한 번:',
  'Leave empty to keep the grove-hosted URLs canonical. Clearing the field switches back instantly.':
    '비워두면 grove가 호스팅하는 URL이 canonical로 유지됩니다. 지우면 곧바로 되돌아갑니다.',
  'Manager score, readiness & the pipeline log': '관리자 점수, 준비도, 파이프라인 로그',
  'Must be an https URL. Leave empty to send readers to your homepage.':
    'https 주소여야 합니다. 비워두면 독자를 홈페이지로 보냅니다.',
  'Only for sites with their own server-rendered': '다음을 직접 서버 렌더링하는 사이트에만 해당합니다:',
  'Pick a day on the calendar to see what\'s happening.': '캘린더에서 날짜를 고르면 그날의 일정이 보입니다.',
  'Register —': '어투 —',
  'Secure checkout by Stripe. Cancel anytime from': 'Stripe 보안 결제. 언제든 해지할 수 있습니다:',
  'Shown once, then stored only as a hash — grove can’t show it to you again. Revoke and make a new one if it goes missing.':
    '한 번만 표시되고 이후에는 해시로만 저장됩니다. grove도 다시 보여줄 수 없어요. 잃어버리면 폐기하고 새로 만드세요.',
  'Signing secret — verify the': '서명 시크릿 — 다음 값을 검증하세요:',
  'Target ·': '타깃 ·',
  'Tell us what worked and what didn\'t →': '좋았던 점과 아쉬웠던 점을 알려주세요 →',
  'The strategist is reading your site and your answers — about a minute.':
    '전략가가 사이트와 답변을 읽고 있습니다. 1분쯤 걸려요.',
  'Then add one line to': '그다음 이 파일에 한 줄만 추가하세요:',
  'Three posts a week without touching a draft.': '초안에 손대지 않고도 주 3편을 발행했습니다.',
  'View live': '게시된 글 보기',
  'We can\'t see the record yet — DNS changes can take up to an hour. Double-check the value, then verify again.':
    '아직 레코드가 보이지 않습니다. DNS 반영에는 최대 한 시간이 걸려요. 값을 다시 확인한 뒤 재시도해 주세요.',
  'What you\'ve sent': '보내신 내용',
  'Your plan & payments': '플랜과 결제',
  'a blank page — write it yourself, or start from Idea studio / SEO set on the right. Anything grove writes for you opens right here. Generate images from the toolbar, then pick when it publishes.':
    '빈 페이지입니다. 직접 쓰셔도 되고, 오른쪽의 아이디어 스튜디오나 SEO 세트에서 시작해도 됩니다. grove가 쓴 글도 모두 여기에서 열립니다. 툴바에서 이미지를 만들고, 발행 시점을 고르세요.',
  'autonomous · loop running': '자율 실행 · 루프 작동 중',
  'checking every few seconds…': '몇 초마다 확인하는 중…',
  'dry run': '테스트 실행',
  'each card shows the tools the agent runs to ship it': '각 카드에는 그 글을 내보내기 위해 에이전트가 쓰는 도구가 표시됩니다',
  'grading failed': '채점 실패',
  'grove assist': 'grove 어시스트',
  'grove is drawing — this takes a few seconds…': 'grove가 그리는 중입니다. 몇 초 걸려요…',
  'grove is writing…': 'grove가 쓰는 중…',
  'grove saves the draft and publishes it at that time, in your local timezone.':
    'grove가 초안을 저장했다가 현지 시간 기준 그 시각에 발행합니다.',
  'grove shipped': 'grove가 내보낸 글',
  'how the agent breaks the plan down': '에이전트가 계획을 어떻게 나누는지',
  'isn’t verified yet — autopilot is paused, but you can queue topics and review every draft.':
    '아직 인증되지 않았습니다. 자동 발행은 멈춰 있지만 주제를 등록하고 초안을 검토할 수는 있어요.',
  'links, table of contents & tags': '링크, 목차, 태그',
  'min score': '최소 점수',
  'not connected': '연결되지 않음',
  'not set up': '설정되지 않음',
  'now drive 24% of all clicks — up from 4% a quarter ago.': '지금은 전체 클릭의 24%를 차지합니다. 한 분기 전에는 4%였어요.',
  'on /blog': '/blog 에서',
  'or type another subdomain — you’ll add one DNS record either way.':
    '또는 다른 서브도메인을 입력하세요. 어느 쪽이든 DNS 레코드 하나만 추가하면 됩니다.',
  'position · clicks': '순위 · 클릭',
  'post manually after publishing': '발행 후 직접 게시',
  'route or reverse proxy. If that’s not you, step 1 above does everything with zero code.':
    '라우트나 리버스 프록시를 말합니다. 해당하지 않는다면 위의 1단계만으로 코드 없이 끝납니다.',
  'this week': '이번 주',
  'to enable.': '하면 켤 수 있습니다.',
  'to grade it (it re-scores the same draft, no rewrite).': '를 누르면 채점합니다 (같은 초안을 다시 채점하며, 새로 쓰지 않습니다).',
  'to restyle.': '를 수정하세요.',
  'what your layer has taken': '내 콘텐츠 레이어가 가져간 글',
  'what’s live right now': '지금 게시된 상태',
  'when each post goes live, and where it is now': '각 글이 언제 나가고 지금 어디까지 왔는지',
  'where the month\'s writing is aimed': '이번 달 글이 겨냥하는 방향',
  'won’t publish until approved': '승인 전에는 발행되지 않습니다',

  /* ── attribute strings that contained an apostrophe, which the first
        version of the unwrapped-string checker silently skipped ─────────── */
  "Add a topic… e.g. 'reduce churn with onboarding nudges'": '주제를 입력하세요… 예: \'온보딩 넛지로 이탈 줄이기\'',
  "Seed term — e.g. 'cold brew'": '시드 키워드 — 예: \'콜드브루\'',
  "No quality score — the manager's evaluation didn't run for this draft. It's held for your review by default.":
    '품질 점수가 없습니다. 이 초안은 관리자 평가가 실행되지 않아 기본적으로 검토 대기 상태입니다.',
  "The quality check hit an error (often a temporary provider outage) and didn't finish. Your draft is safe — use “Re-run check” to grade it.":
    '품질 검사가 오류로 끝나지 않았습니다 (대개 일시적인 제공자 장애입니다). 초안은 안전하게 보관되어 있으니 “검사 다시 실행”으로 채점하세요.',
  "The one thing that would've made Grove worth keeping…": 'grove를 계속 쓸 만하게 만들었을 단 한 가지…',
  "We're sorry to see you go": '떠나신다니 아쉽습니다',
  "What should the picture show? (blank = illustrate the section you're in)":
    '어떤 그림이 필요하신가요? (비워두면 지금 보고 있는 섹션을 그립니다)',
  "grove's articles, inside the blog you already run": '이미 운영 중인 블로그 안에 grove의 글을',

  /* ── plan chat (server-side replies) ─────────────────────────────────── */
  'I hit a snag processing that — the plan is unchanged. Try again in a moment.':
    '처리 중 문제가 생겼습니다. 계획은 그대로예요. 잠시 후 다시 시도해 주세요.',
  "This month's plan-revision budget is used up ({n} revisions). I can still answer questions about the plan, and the monthly re-plan on the 1st takes your notes into account.":
    '이번 달 계획 수정 횟수({n}회)를 모두 사용했습니다. 계획에 대한 질문에는 계속 답할 수 있고, 매월 1일 재수립 때 남기신 내용이 반영됩니다.',

  /* ── the site's language control (Brand voice) ───────────────────────── */
  'Switching…': '전환하는 중…',
  'Could not change the language — try again.': '언어를 변경하지 못했습니다. 다시 시도해 주세요.',
  'One setting for this site: what grove writes in — articles, FAQs, social posts, the plan — and what grove speaks to you in while you manage it. Applies the moment you pick. Research runs in this language too, so the sources cited are ones your readers can open. Already published articles stay as they are.':
    '이 사이트의 언어 설정 하나로 모두 정해집니다. grove가 쓰는 글, FAQ, 소셜 게시물, 계획은 물론 관리 화면에서 grove가 쓰는 언어까지 바뀝니다. 선택하는 즉시 적용돼요. 조사도 이 언어로 진행하므로 인용하는 자료는 독자가 열어볼 수 있는 것들입니다. 이미 발행한 글은 그대로 유지됩니다.',

  /* ── strategy hero + planning cadence ────────────────────────────────── */
  'Marketing agent': '마케팅 에이전트',
  "{host} · the agent's plan for {month}": '{host} · {month} 에이전트 계획',
  'Own {pillar} — {posts} posts, {conversion} built to convert.': '{pillar} 공략 — {posts}편 중 {conversion}편은 전환용입니다.',
  'Own {pillar} — {posts} posts building search authority.': '{pillar} 공략 — 검색 신뢰도를 쌓는 {posts}편.',
  'Ship 1 post and prove the channel.': '1편을 내보내 채널의 가능성을 확인합니다.',
  'Ship {n} posts and prove the channel.': '{n}편을 내보내 채널의 가능성을 확인합니다.',
  'The plan for this month is still being drafted.': '이번 달 계획을 아직 작성 중입니다.',
  'Pillars and slots land as soon as the strategist finishes planning.': '전략가가 계획을 마치는 대로 콘텐츠 축과 일정이 채워집니다.',
  '1 pillar': '콘텐츠 축 1개',
  '{n} pillars': '콘텐츠 축 {n}개',
  '{n} top-funnel': '인지 단계 {n}편',
  '{n} mid-funnel': '고려 단계 {n}편',
  '{n} conversion': '전환 단계 {n}편',
  'posts': '편',
  'words (est.)': '예상 글자수',
  '/ wk': '/ 주',
  'Target · {goal}': '목표 · {goal}',
  'Weekly': '주간',
  'Daily': '일간',
  'Week {n}': '{n}주차',
  'Week {n} · {month}': '{n}주차 · {month}',
  'Today · {date}': '오늘 · {date}',
  'Publish “{title}”': '“{title}” 발행',
  'Tracked by Analytics': '분석으로 측정',
  '{posts} posts mapped across {pillars} pillars — approve changes any time in the chat below.':
    '{pillars}개 축에 {posts}편을 배치했습니다. 아래 대화에서 언제든 수정할 수 있어요.',
  '1 run': '1회 실행',
  '{n} runs': '{n}회 실행',
  '1 draft': '초안 1편',
  '{n} drafts': '초안 {n}편',
  '1 review': '검토 1건',
  '{n} reviews': '검토 {n}건',
  'continuous': '상시',

  /* ── strategist thread ───────────────────────────────────────────────── */
  '1 message in this month’s thread': '이번 달 대화 1건',
  '{n} messages in this month’s thread': '이번 달 대화 {n}건',
  '1 plan change left': '수정 1회 남음',
  '{n} plan changes left': '수정 {n}회 남음',
  '1 plan change made': '수정 1회 반영됨',
  '{n} plan changes made': '수정 {n}회 반영됨',
  '1 earlier message': '이전 메시지 1건',
  '{n} earlier messages': '이전 메시지 {n}건',

  /* ── analytics ───────────────────────────────────────────────────────── */
  '{host} · how the blog is compounding': '{host} · 블로그가 쌓이는 추이',
  'Organic performance': '검색 유입 성과',
  'Traffic sources': '유입 경로',
  'Ranking distribution': '순위 분포',
  'Content funnel': '콘텐츠 퍼널',
  'Synced from Search Console & first-party events ·': 'Search Console과 자체 수집 데이터 기준 ·',
  'Google Analytics · every page, not just the blog ·': 'Google Analytics · 블로그뿐 아니라 모든 페이지 ·',
  'Positions 1–3': '1–3위',
  'Positions 4–10': '4–10위',
  'Positions 11–20': '11–20위',
  'Positions 21+': '21위 이하',
  'Clicks to blog': '블로그 클릭',
  'Read past 50%': '50% 이상 읽음',
  'Email captured': '이메일 확보',
  'Started trial': '체험 시작',
  'Page views': '페이지뷰',
  'Active users': '활성 사용자',
  'Avg. engagement': '평균 참여도',
  'Blog views': '블로그 조회',
  'Avg. time on page': '평균 체류시간',
  'Events tracked': '측정된 이벤트',
  'The SaaS founder’s guide to compounding traffic': 'SaaS 창업자를 위한 트래픽 복리 가이드',
  'How to write for answer engines': 'AI 검색에 맞춰 쓰는 법',
  '10 onboarding mistakes killing activation': '활성화를 망치는 온보딩 실수 10가지',
  'Programmatic SEO without a dev team': '개발팀 없이 하는 프로그래매틱 SEO',
  'How we cut SaaS churn 18% in a quarter': '한 분기에 SaaS 이탈률을 18% 줄인 방법',
  'The honest cost of an in-house content team': '사내 콘텐츠 팀의 실제 비용',

  /* ── the rest of the sweep ───────────────────────────────────────────── */
  'Beta codes': '베타 코드',
  'Cluster around “': '이 글을 중심으로 묶기 “',
  'Hub: “': '허브: “',
  'targets “': '타깃 “',
  'No past chats yet for': '아직 대화 기록이 없습니다:',
  'Thought ·': '생각 ·',
  'No article matches “': '일치하는 글이 없습니다 “',
  'Grove is ready to write for': 'grove가 글을 쓸 준비가 됐습니다:',
  'Prefer to write it yourself?': '직접 쓰고 싶으신가요?',
  'Manager quality score · last decision: {action}': '관리자 품질 점수 · 최근 판정: {action}',
  'Overall score {v} of 100': '종합 점수 100점 만점에 {v}점',
  'Plans from $': '플랜 시작가 $',
  'Not continuing?': '계속 사용하지 않으시나요?',
  'planned ·': '예정 ·',
  'Auto-posts a hook + link when an article publishes.': '글이 발행되면 후크와 링크를 자동으로 게시합니다.',
  'Shares the article as a LinkedIn post on your profile.': '내 프로필에 LinkedIn 게시물로 글을 공유합니다.',
  'Connected.': '연결됨.',
  'Connected as {handle}.': '{handle} 계정으로 연결됨.',
  'If your registrar says the value must end with a dot, use': '등록기관에서 값이 점으로 끝나야 한다고 하면 다음을 사용하세요:',
  'Preview —': '미리보기 —',
  'The wildcard rule is what makes this work end to end — it carries': '와일드카드 규칙이 전 과정을 이어줍니다. 이 규칙이 전달하는 것:',
  '{label} color': '{label} 색상',
  'Haven’t set up step 1 yet? Grove hosts your blog at': '1단계를 아직 설정하지 않으셨나요? grove가 블로그를 다음 주소에서 호스팅합니다:',
  '{n} out of 5': '5점 만점에 {n}점',
  'Run this in the repository that holds your blog': '블로그가 있는 저장소에서 실행하세요',
  'Once your first post publishes, its X / LinkedIn variants show up here.': '첫 글이 발행되면 X와 LinkedIn 버전이 여기에 표시됩니다.',
  'The search queries you rank for appear here once Search Console is connected.': 'Search Console을 연결하면 순위에 오른 검색어가 여기에 표시됩니다.',
  'this week.': '이번 주.',
  '1 draft is ready — approving keeps your publishing cadence on track.': '초안 1편이 준비됐습니다. 승인하면 발행 주기를 유지할 수 있어요.',
  '{n} drafts are ready — approving keeps your publishing cadence on track.': '초안 {n}편이 준비됐습니다. 승인하면 발행 주기를 유지할 수 있어요.',
  'Review 1 draft →': '초안 1편 검토하기 →',
  'Review {n} drafts →': '초안 {n}편 검토하기 →',
  '1 draft needs review': '초안 1편이 검토를 기다립니다',
  '{n} drafts need review': '초안 {n}편이 검토를 기다립니다',
  '{channels} cross-posting stopped': '{channels} 크로스포스팅이 중단됐습니다',
  'PNG, JPEG, WebP or GIF · up to': 'PNG, JPEG, WebP, GIF · 최대',
  'Manager score · attempt': '관리자 점수 · 시도',
  'Title & SEO': '제목과 SEO',
  'failed —': '실패 —',
  'first tweet': '첫 트윗',
  'Files read:': '읽은 파일:',
  'last read': '마지막 읽기',

  /* ── whole sentences rebuilt from fragments (word order differs in ko) ── */
  'Where the “Try {business}” banner sends readers': '“{business} 사용해 보기” 배너가 독자를 보내는 곳',
  'You have {n} posts a month, free, through {date}. No card, nothing to cancel — when it ends, everything you’ve published stays exactly where it is.':
    '{date}까지 매달 {n}편을 무료로 사용하실 수 있습니다. 카드도, 해지할 것도 없어요. 기간이 끝나도 발행한 글은 모두 그대로 남습니다.',
  'You have {n} posts a month, free. No card, nothing to cancel — when it ends, everything you’ve published stays exactly where it is.':
    '매달 {n}편을 무료로 사용하실 수 있습니다. 카드도, 해지할 것도 없어요. 기간이 끝나도 발행한 글은 모두 그대로 남습니다.',
  'of effort · 1 post': '비중 · 1편',
  'of effort · {n} posts': '비중 · {n}편',
  'Over the {range}, your content earned {clicks} clicks and {referrals} answer-engine referrals.':
    '{range} 동안 콘텐츠가 클릭 {clicks}회와 AI 검색 유입 {referrals}회를 만들었습니다.',
  'Over the {range}, your content earned {clicks} clicks.':
    '{range} 동안 콘텐츠가 클릭 {clicks}회를 만들었습니다.',

  'first-party events': '자체 수집 데이터',
  '{n} live': '{n}편 게시됨',
  'queued': '대기 중',
  'no slots': '슬롯 없음',

  /* ── auth (components/AuthForm.tsx) ──────────────────────────────────────
     One surface for sign-in and sign-up, so the copy never promises a
     "create account" step that doesn't exist. */
  'Sign in to Grove': 'Grove 로그인',
  'Enter your email to continue. New here? We’ll create your account automatically.':
    '이메일을 입력하면 바로 시작할 수 있어요. 처음이신가요? 계정은 자동으로 만들어 드립니다.',
  'Continue with Google': 'Google로 계속하기',
  'or': '또는',
  'Email': '이메일',
  'Password (8+ chars)': '비밀번호 (8자 이상)',
  'One sign-in for everything. No account yet? Just continue — we’ll set it up.':
    '로그인 하나로 모든 기능을 쓸 수 있어요. 계정이 없다면 그대로 진행하세요. 저희가 만들어 드립니다.',
  'Account created — check {email} and click the link to finish. It signs you straight in.':
    '계정을 만들었어요. {email}로 보낸 링크를 눌러 마무리해 주세요. 누르면 바로 로그인됩니다.',
  'That email already has an account, but the password is wrong. Try again, or reset it.':
    '이미 가입된 이메일인데 비밀번호가 맞지 않아요. 다시 입력하거나 비밀번호를 재설정해 주세요.',

  /* ── onboarding · about you ──────────────────────────────────────────────
     The option strings are stored ANSWERS (user_metadata), so the English is
     the value and this is only how it is displayed — see the note in
     app/onboarding/about/page.tsx. */
  'Welcome — a couple of quick things': '환영합니다 — 몇 가지만 여쭤볼게요',
  'Tell us about you': '어떤 분이신가요?',
  'This tailors your strategy and helps us understand who Grove is writing for. Takes ten seconds.':
    '전략을 맞춤화하고 Grove가 누구를 위해 글을 쓰는지 파악하는 데 쓰입니다. 10초면 끝나요.',
  'How did you find us?': 'Grove를 어떻게 알게 되셨나요?',
  'Select one…': '하나를 선택하세요…',
  'Organization name': '회사·팀 이름',
  'Acme Inc.': '아크미 주식회사',
  'What sector are you in?': '어떤 분야에서 일하시나요?',
  'How big is your team?': '팀 규모는 어떻게 되나요?',
  'Loading…': '불러오는 중…',
  'Google / search': 'Google / 검색',
  'X (Twitter)': 'X (트위터)',
  'Reddit / community': 'Reddit / 커뮤니티',
  'Friend or colleague': '지인·동료 소개',
  'Newsletter / blog': '뉴스레터 / 블로그',
  'YouTube / podcast': '유튜브 / 팟캐스트',
  'Other': '기타',
  'SaaS / Software': 'SaaS / 소프트웨어',
  'E-commerce / Retail': '이커머스 / 리테일',
  'Agency / Marketing services': '에이전시 / 마케팅 서비스',
  'Media / Content / Creator': '미디어 / 콘텐츠 / 크리에이터',
  'Finance / Fintech': '금융 / 핀테크',
  'Health / Wellness': '헬스케어 / 웰니스',
  'Education': '교육',
  'Real estate / Property': '부동산',
  'Travel / Hospitality': '여행 / 숙박',
  'Professional services': '전문 서비스',
  'Just me': '저 혼자',

  /* ── onboarding · domain ─────────────────────────────────────────────── */
  'Step 1 of 2': '2단계 중 1단계',
  'Enter your domain': '도메인을 입력하세요',
  'Paste your site’s address. You can prove you own it on the next screen, or skip that and come back later.':
    '사이트 주소를 붙여넣으세요. 소유권 확인은 다음 화면에서 하거나, 건너뛰고 나중에 해도 됩니다.',
  'Failed to create domain': '도메인을 등록하지 못했어요',
  'Your existing sites keep running. {plan} adds room for this one.':
    '기존 사이트는 그대로 운영됩니다. {plan} 플랜이면 이 사이트까지 추가할 수 있어요.',
  'See {plan} →': '{plan} 살펴보기 →',

  /* ── onboarding · verify ─────────────────────────────────────────────── */
  'Step 2 of 2': '2단계 중 2단계',
  'Verify ownership of {host}': '{host} 소유권 확인',
  'Pick whichever method is easiest. You only need to do {one}. We check all three automatically.':
    '편한 방법을 고르세요. {one} 가지만 하면 됩니다. 세 가지 모두 자동으로 확인해요.',
  'one|only one of the three methods': '한',
  'DNS record': 'DNS 레코드',
  'recommended': '권장',
  'Meta tag': '메타 태그',
  'File upload': '파일 업로드',
  'Where:': '위치:',
  'Why:': '이유:',
  'Why recommended:': '권장 이유:',
  'Heads up:': '참고:',
  'Path:': '경로:',
  'Contents (exactly):': '파일 내용 (그대로):',
  'your DNS provider (Cloudflare, Namecheap, GoDaddy, Vercel domains).':
    'DNS 제공업체 (Cloudflare, Namecheap, GoDaddy, Vercel Domains).',
  'works with any website setup — even sites behind auth (Clerk, Auth0), Cloudflare Access, or proprietary CMS.':
    '어떤 사이트 구성에서도 동작합니다. 로그인 뒤에 있는 사이트(Clerk, Auth0)나 Cloudflare Access, 자체 CMS도 문제없어요.',
  'Type': '유형',
  'Name / Host': '이름 / 호스트',
  // 'Value' is already in the DNS section of the dashboard's embed page.
  '(or your apex domain)': '(또는 최상위 도메인)',
  'Auto / 3600': '자동 / 3600',
  'Propagation is usually under a minute. Up to 24h in rare cases.':
    '보통 1분 안에 반영됩니다. 드물게 최대 24시간이 걸릴 수 있어요.',
  'the {head} of your homepage HTML.': '홈페이지 HTML의 {head} 안.',
  'one line of code. Survives most auth setups because homepages are public.':
    '코드 한 줄이면 됩니다. 홈페이지는 공개돼 있으니 대부분의 로그인 설정에서도 동작해요.',
  'Verify it lives at {url} in the page source (right click → View Page Source).':
    '{url} 페이지 소스에서 확인해 보세요 (우클릭 → 페이지 소스 보기).',
  'upload a plain-text file to your site root.': '사이트 루트에 텍스트 파일을 업로드하세요.',
  'some auth middleware (Clerk, NextAuth) protects this path by default. Use DNS or meta tag if you hit issues.':
    '일부 인증 미들웨어(Clerk, NextAuth)는 이 경로를 기본으로 막습니다. 문제가 생기면 DNS나 메타 태그를 사용하세요.',
  'Checking all methods…': '모든 방법을 확인하는 중…',
  'I added it — verify now': '추가했어요 — 지금 확인',
  'Not verified yet — try again in a minute.': '아직 확인되지 않았어요. 잠시 후 다시 시도해 주세요.',
  'Don’t have DNS access right now? {skip} You can look around and see the topics Grove found for your site. Writing starts once you verify.':
    '지금 DNS에 접근할 수 없나요? {skip} 먼저 둘러보면서 Grove가 찾은 주제를 확인할 수 있어요. 글쓰기는 소유권 확인이 끝나면 시작됩니다.',
  'Skip for now →': '나중에 하기 →',

  /* ── onboarding · MCP offer ──────────────────────────────────────────── */
  'Optional — for developers': '선택 사항 — 개발자용',
  'Verified. Now — is {host}’s blog in a repo?': '확인됐습니다. 혹시 {host}의 블로그가 저장소 안에 있나요?',
  'Is your blog in a repo?': '블로그가 저장소 안에 있나요?',
  'import the new grove articles': 'grove의 새 글을 가져와 줘',
  'The agent gets the rest from grove itself — ask it for the {tool}, which covers the analytics beacon your pages need to keep and where grove should point its canonical URLs once yours are live.':
    '나머지는 에이전트가 grove에서 직접 받아 갑니다. {tool}을 요청하면 페이지에 남겨 둬야 할 분석 비콘과, 직접 만든 URL이 살아난 뒤 grove가 canonical을 어디로 가리켜야 하는지까지 안내해요.',
  'No repo? That’s fine — {embed} is one snippet and needs no code.':
    '저장소가 없어도 괜찮아요. {embed}는 스니펫 하나면 되고 코드가 필요 없습니다.',
  'the embed': '임베드',

  /* ── onboarding · intent (the strategist's interview) ────────────────────
     The question text and the OPTIONS both live in lib/strategy/interview.ts.
     The options are stored answers fed verbatim to the strategist, so — as in
     "about you" — English is the value and this is only the display. */
  'STEP 5 OF 6 — INTENT': '6단계 중 5단계 — 목표',
  'A few questions for {host}.': '{host}에 대해 몇 가지 여쭤볼게요.',
  'your blog': '블로그',
  'The strategist agent uses these to plan each month. All optional — skip what’s not clear yet.':
    '전략 에이전트가 매달 계획을 세울 때 참고합니다. 모두 선택 사항이니 아직 모호한 항목은 건너뛰셔도 돼요.',
  'Pick up to 2.': '최대 2개까지 선택하세요.',
  'Type a sentence or two…': '한두 문장으로 적어 주세요…',
  'Skip for now': '나중에 하기',
  'Your free first article is ready.': '무료 첫 글이 준비됐어요.',
  'Read it in the review queue': '검토 대기열에서 읽어 보기',
  'Grove is writing your free first article for this site. It usually appears in the review queue within an hour, and no card is needed.':
    'Grove가 이 사이트의 무료 첫 글을 쓰고 있어요. 보통 한 시간 안에 검토 대기열에 올라오고, 카드는 필요 없어요.',
  'Save and continue →': '저장하고 계속 →',
  'Failed to save': '저장하지 못했어요',

  'What does the blog need to do for the business this month?':
    '이번 달 블로그가 비즈니스에 어떤 역할을 해야 하나요?',
  'drive trial signups / conversions': '체험 가입·전환 늘리기',
  'capture organic search traffic': '검색 유입 확보하기',
  'build authority with a specific audience': '특정 독자층에서 전문성 쌓기',
  'support sales / partnerships': '영업·파트너십 지원하기',
  'keep customers engaged after signup': '가입 후 고객 관계 유지하기',
  'What\'s the single number you\'d most like to move?': '가장 움직이고 싶은 지표 하나는 무엇인가요?',
  'product signups from blog': '블로그를 통한 제품 가입',
  'organic search sessions': '검색 유입 세션',
  'newsletter subscriptions': '뉴스레터 구독',
  'inbound demo requests': '데모 문의',
  'time-on-page / read-through': '체류 시간 / 완독률',
  'Who specifically do you want each article to land with? (pick up to 2)':
    '각 글이 정확히 누구에게 닿기를 바라시나요? (최대 2개)',
  'These become the lens every example, anecdote, and CTA is written for.':
    '모든 예시와 일화, CTA가 이 독자를 기준으로 쓰입니다.',
  'founders / solo product owners': '창업자 / 1인 제품 담당자',
  'product designers': '프로덕트 디자이너',
  'engineering managers / tech leads': '엔지니어링 매니저 / 테크 리드',
  'marketing / growth ops': '마케팅 / 그로스',
  'agencies & freelancers': '에이전시·프리랜서',
  'enterprise buyers': '엔터프라이즈 구매 담당자',
  'individual consumers': '개인 소비자',
  'What\'s the concrete next-step you want a conversion-intent article to push?':
    '전환을 노리는 글에서 독자가 밟았으면 하는 구체적인 다음 단계는 무엇인가요?',
  'Used verbatim by the manager agent when grading CTAs.':
    '관리자 에이전트가 CTA를 평가할 때 그대로 사용합니다.',
  'Any topics, competitors, or framings the blog should never touch?':
    '블로그가 절대 다루지 말아야 할 주제나 경쟁사, 표현이 있나요?',
  'Name competitors explicitly — they become a hard do-not-mention list for the writer + validator.':
    '경쟁사는 이름을 그대로 적어 주세요. 작성 에이전트와 검증 단계의 금지 목록이 됩니다.',
  'Paste 1–2 posts (or URLs) that already sound exactly like your brand.':
    '이미 브랜드 톤에 꼭 맞는 글 1~2편(또는 URL)을 붙여 넣어 주세요.',
  'The single biggest lever on voice. The writer is few-shot anchored on these real excerpts — not on guesses from your landing page.':
    '톤앤매너에 가장 큰 영향을 주는 항목입니다. 작성 에이전트가 랜딩 페이지에서 추측하는 대신 이 실제 예시를 기준으로 글을 씁니다.',
  'Who is the article narrator?': '글의 화자는 누구인가요?',
  'Drives the opening hook and every "I/we" in the piece.':
    '도입부와 글 전체의 1인칭 표현을 결정합니다.',
  'a named person ("I", a founder/author with a byline)': '실명 개인 (바이라인이 있는 창업자·저자, "나")',
  'the company ("we", collective voice)': '회사 (집합적인 "우리")',
  'no first person (third-person, editorial)': '1인칭 없음 (3인칭 에디토리얼)',
  'Pick the 2–3 attributes that most define how you sound.':
    '브랜드의 목소리를 가장 잘 설명하는 속성을 2~3개 골라 주세요.',
  'Each becomes a we-are / we-are-not rule the writer and brand-review grade against.':
    '각 항목이 작성과 브랜드 검토 단계에서 "이렇게 쓴다 / 이렇게 쓰지 않는다" 규칙이 됩니다.',
  'casual & conversational (not formal/institutional)': '편안한 대화체 (격식체·기관 어투가 아님)',
  'peer-level & collaborative (not authoritative/expert-down)': '동료 같은 협업 톤 (내려다보는 전문가 어투가 아님)',
  'direct & matter-of-fact (not warm/effusive)': '단도직입적이고 담백함 (따뜻하고 다정한 어투가 아님)',
  'technical & precise (not simplified/hand-wavy)': '기술적이고 정확함 (뭉뚱그리거나 단순화하지 않음)',
  'bold & energetic (not calm/measured)': '대담하고 활기참 (차분하고 절제된 어투가 아님)',
  'playful & witty (not serious/earnest)': '재치 있고 유쾌함 (진지하고 무게 있는 어투가 아님)',
  'opinionated & forward-looking (not neutral/established)': '뚜렷한 관점과 미래 지향 (중립적이거나 정석적이지 않음)',
  'Words, phrases, or clichés you\'d never say.': '절대 쓰지 않을 단어나 표현, 상투어를 적어 주세요.',
  'Merged into the banned-phrase list for this brand specifically.':
    '이 브랜드 전용 금지 표현 목록에 추가됩니다.',

  /* ── plan catalogue (lib/plans.ts) ───────────────────────────────────────
     Shown on the landing's pricing table and on /dashboard/billing. Plan
     NAMES stay English — "Starter" is what the invoice says. */
  'One site, publishing about three times a week.': '사이트 1개, 주 3회 정도 발행합니다.',
  '12 posts / month': '월 12편',
  '1 domain': '도메인 1개',
  'Full SEO pipeline': 'SEO 파이프라인 전체',
  'Email support': '이메일 지원',
  'Up to three sites, publishing daily.': '사이트 최대 3개, 매일 발행합니다.',
  '40 posts / month': '월 40편',
  'Up to 3 domains': '도메인 최대 3개',
  'Social auto-publish': '소셜 자동 게시',
  'Search Console insights': 'Search Console 인사이트',
  'Agencies and teams running many client blogs.': '여러 고객사 블로그를 운영하는 에이전시와 팀을 위한 플랜입니다.',
  '150 posts / month': '월 150편',
  'Unlimited domains': '도메인 무제한',
  'Priority pipeline': '우선 처리 파이프라인',
  'Priority support': '우선 지원',
  'billed monthly': '월간 결제',
  '${total} billed yearly': '연 $({total}) 결제',
  '/mo — ${total} billed annually': '/월 — 연 $({total}) 결제',
  'Start free': '무료로 시작하기',

  /* ── landing · search result (lib/site.ts) ───────────────────────────────
     The <title> and meta description. What a Korean searcher reads BEFORE
     the page — the highest-value strings on the marketing site. */
  'Grove AI — AI agent that writes & auto-publishes SEO blog posts':
    'Grove AI — SEO 블로그 글을 쓰고 자동 발행하는 AI 에이전트',
  'grove is an AI marketing agent that researches the live SERP, writes blog posts in your voice, and auto-publishes them to your site — built to rank on Google and get cited by ChatGPT.':
    'grove는 실시간 검색 결과를 조사하고, 브랜드의 목소리로 블로그 글을 써서, 사이트에 자동으로 발행하는 AI 마케팅 에이전트입니다. 구글 상위 노출과 ChatGPT 인용을 목표로 만들었습니다.',

  /* ── landing · nav + footer ──────────────────────────────────────────── */
  'Agents': '에이전트',
  'Platform': '플랫폼',
  'Pricing': '요금제',
  'FAQ': '자주 묻는 질문',
  'Get Started': '시작하기',
  'Dashboard': '대시보드',
  'Product': '제품',
  'Legal': '약관',
  'Privacy': '개인정보처리방침',
  'Terms': '이용약관',
  'Paste the blog section once. Grove researches, writes and publishes into it from there.':
    '블로그 섹션을 한 번 붙여 넣어 두면, Grove가 조사하고 쓰고 그 안에 발행합니다.',
  '© {year} Grove — paste once, grow from there.': '© {year} Grove — 한 번 붙여 넣고, 계속 키우세요.',

  /* ── landing · hero ─────────────────────────────────────────────────────
     `{br}` marks where the display headline breaks; the translation puts it
     where Korean wants it, or drops it. */
  'Paste a blog section into your site{br}and watch it grow.': '블로그 섹션을 사이트에 붙여 넣고{br}자라는 걸 지켜보세요.',
  'One snippet, pasted once. Grove finds what your customers are searching for, writes the posts, and publishes them into that section — under your name, on a schedule you set.':
    '코드 한 줄을 한 번만 붙여 넣으세요. Grove가 고객이 무엇을 검색하는지 찾아내고, 글을 쓰고, 정해 둔 일정에 맞춰 여러분의 이름으로 그 섹션에 발행합니다.',
  'Get started': '시작하기',
  'Open dashboard': '대시보드 열기',
  'See how it works': '어떻게 작동하나요',
  'Paste the blog section': '블로그 섹션 붙여 넣기',
  'One snippet. Nothing to install.': '스니펫 하나면 됩니다. 설치할 것도 없어요.',
  'Verify you own the domain': '도메인 소유권 확인',
  'DNS or meta tag · 2 min': 'DNS 또는 메타 태그 · 2분',
  'Approve, or let it run': '직접 승인하거나, 맡겨 두거나',
  'Your call, changeable any time': '언제든 바꿀 수 있습니다',

  /* ── landing · product mockups (grove's own UI chrome) ───────────────────
     The demo customer's article titles and keywords are `sample()` in
     components/Landing.tsx — English on purpose. Everything here is grove's
     own interface, which a Korean owner really does see in Korean. */
  '61 reads this week': '이번 주 읽음 61회',
  '3 a week, on schedule': '주 3편, 일정대로',
  'being researched now': '지금 조사하는 중',
  'one draft needs a look': '초안 1편을 확인해 주세요',
  'manage site': '사이트 관리',
  'When each post goes live': '각 글이 언제 게시되는지',
  'Published 4 articles this week. Reads are up on last month.': '이번 주에 4편을 발행했어요. 읽음 수가 지난달보다 늘었습니다.',
  'All caught up — no drafts to review': '모두 처리했어요 — 검토할 초안이 없습니다',
  '“{post}” is your best post this month. Want me to write three more around it?':
    '이번 달 성과가 가장 좋은 글은 “{post}”입니다. 이 주제로 3편 더 쓸까요?',
  'Topical authority map': '주제 권위도 맵',
  'Hub-and-spoke clusters — own a topic, not just a keyword': '허브-스포크 클러스터 — 키워드가 아니라 주제를 차지하세요',
  'Published|cluster node': '발행됨',
  'Gap': '공백',
  '6 of 6 spokes covered · 0 gaps worth filling': '스포크 6개 중 6개 완료 · 메울 공백 없음',
  'How July’s effort is allocated': '7월 작업량 배분',
  '{n} posts planned': '{n}편 계획됨',
  'The month, week by week': '주 단위로 본 이번 달',
  '{n} posts': '{n}편',
  'Thought · {n}s': '생각함 · {n}초',
  'I’ll map topical authority, allocate the content pillars, and lay out the month week by week.':
    '주제 권위도를 그리고, 콘텐츠 축을 배분한 다음, 이번 달을 주 단위로 짜 볼게요.',
  'Undo': '되돌리기',
  'Strategy agent': '전략 에이전트',
  'Decides what to write next': '다음에 쓸 글을 정합니다',
  'Grove checks what already ranks for your keywords, compares it to what you’ve published, and turns the gaps into a dated plan for the month.':
    'Grove가 해당 키워드에서 이미 상위에 오른 글을 확인하고, 여러분이 발행한 글과 비교한 뒤, 그 차이를 날짜가 박힌 한 달 계획으로 만듭니다.',
  'Explore the Strategy agent →': '전략 에이전트 살펴보기 →',
  'the agent loop, running live': '실제로 돌아가는 에이전트 루프',
  'Add a topic… e.g. “{example}”': '주제를 추가하세요… 예: “{example}”',
  'PUBLISHING': '발행 방식',
  'CADENCE': '주기',
  '/ week': '/ 주',
  'PUBLISHED': '발행됨',
  '{n} reads': '읽음 {n}회',
  'SCORE': '점수',
  'I’ll draft the post in your voice, score it against the publish bar, and schedule it with the rest of the queue.':
    '브랜드의 목소리로 초안을 쓰고, 발행 기준에 맞춰 점수를 매긴 다음, 대기열에 함께 예약해 둘게요.',
  '{n} queued': '{n}편 대기 중',
  'Write agent': '작성 에이전트',
  'Writes full drafts in your voice': '브랜드의 목소리로 완성된 초안을 씁니다',
  'Grove learns from the posts you already have, then writes finished articles with real sources — and shows you where it matched your voice.':
    'Grove가 기존 글에서 배운 다음, 실제 출처를 인용한 완성된 글을 씁니다. 어느 부분에서 목소리를 맞췄는지도 보여 드려요.',
  'Explore the Write agent →': '작성 에이전트 살펴보기 →',
  'how the blog is compounding': '블로그가 어떻게 쌓이고 있는지',
  'Over the past 30 days, your content earned {clicks}.': '지난 30일 동안 콘텐츠가 {clicks}를 만들었습니다.',
  '{n} clicks': '클릭 {n}회',
  'Google Search': '구글 검색',
  'Direct': '직접 유입',
  'Social + referral': '소셜·추천 유입',
  'What’s actually driving clicks this month?': '이번 달 클릭을 실제로 만든 건 무엇인가요?',
  'Google Search still drives the vast majority of visits. Impressions are climbing faster than clicks — a CTR opportunity.':
    '방문의 대부분은 여전히 구글 검색에서 옵니다. 노출이 클릭보다 빠르게 늘고 있으니 CTR을 올릴 여지가 있어요.',
  'Titles': '제목',
  '{n} rewritten': '{n}개 다시 씀',
  'Analytics agent': '분석 에이전트',
  'Shows you what’s actually working': '무엇이 실제로 통하는지 보여 줍니다',
  // "plain English" is an idiom for "no jargon", not a claim about the
  // language — so the Korean says "쉬운 말", which is what it actually means.
  'Ask a question in plain English, get an answer in plain English — which posts earn clicks, which are slipping, what to do next. No Search Console spreadsheet to decipher.':
    '쉬운 말로 물으면 쉬운 말로 답합니다. 어떤 글이 클릭을 얻고, 어떤 글이 밀리고 있으며, 다음에 무엇을 해야 하는지까지요. Search Console 스프레드시트를 해독할 필요가 없습니다.',
  'Explore the Analytics agent →': '분석 에이전트 살펴보기 →',

  /* ── landing · embed section ─────────────────────────────────────────── */
  'Embed anywhere': '어디에나 임베드',
  'One line of code.{br}The blog lives on your site.': '코드 한 줄이면{br}블로그가 내 사이트 안에 자리잡습니다.',
  'Paste one script tag and your newest posts appear on your own domain — updating themselves every time Grove publishes. No rebuild, no CMS to wire up.':
    '스크립트 태그 하나만 붙여 넣으면 최신 글이 내 도메인에 나타나고, Grove가 발행할 때마다 알아서 갱신됩니다. 다시 빌드할 필요도, CMS를 연결할 필요도 없어요.',
  'Embed snippet': '임베드 스니펫',
  'Turn homepage visitors into readers': '홈페이지 방문자를 독자로',
  'Paste it once.{br}Never touch it again.': '한 번 붙여 넣으면{br}다시 손댈 일이 없습니다.',
  'Consistent voice': '일관된 목소리',
  'Sounds like you, everywhere': '어디서든 우리 브랜드의 말투로',
  'Grove reads your site first — what you sell, who you sell to, how you write — before it drafts a word.':
    'Grove는 한 글자 쓰기 전에 사이트부터 읽습니다. 무엇을 파는지, 누구에게 파는지, 어떻게 쓰는지까지요.',
  'Auto-posting': '자동 게시',
  'Posts to X and{br}LinkedIn for you': 'X와 LinkedIn에도{br}대신 올려 줍니다',
  'Zero upkeep': '관리 부담 없음',
  'Set it once, forget it': '한 번 설정하면 끝',
  'Nothing to babysit. Every new post reaches your site, your blog and your social accounts on its own.':
    '지켜볼 것이 없습니다. 새 글이 사이트와 블로그, 소셜 계정까지 알아서 도착합니다.',
  'Where your posts can go': '글이 도착할 수 있는 곳',
  'Hosted blog': '호스팅 블로그',
  'One-line embed': '한 줄 임베드',
  'Webhook': '웹훅',
  'JSON API': 'JSON API',

  /* ── landing · stats strip ───────────────────────────────────────────── */
  '4 checks': '4가지 검사',
  'every draft is scored on strategy, marketing, craft and safety': '모든 초안을 전략·마케팅·완성도·안전성으로 채점합니다',
  'a post has to earn its score before it can publish': '점수를 얻지 못한 글은 발행되지 않습니다',
  '1 line': '한 줄',
  'of code to run the whole blog on your own site': '의 코드로 내 사이트에서 블로그 전체를 운영합니다',
  'third-party trackers — your reader data stays yours': '개의 서드파티 추적기 — 독자 데이터는 온전히 여러분의 것입니다',

  /* ── landing · agents + platform sections ────────────────────────────── */
  'Meet the agents': '에이전트 소개',
  'Three agents.{br}One growing blog.': '에이전트 셋이{br}블로그 하나를 키웁니다.',
  'Each one does a job you’d otherwise hire for, and hands the work to the next without being asked.':
    '각자 사람을 뽑아야 했을 일을 맡고, 시키지 않아도 다음 에이전트에게 넘깁니다.',
  'Everything a content team does.': '콘텐츠 팀이 하는 모든 일.',
  'Planning, writing, scheduling, publishing, distribution and reporting — connected, so nothing falls between tools.':
    '기획, 작성, 일정 관리, 발행, 배포, 리포팅까지 하나로 이어져 도구 사이에서 새는 일이 없습니다.',
  'Published|post status': '발행됨',
  'Posted': '게시됨',
  'Distribution →': '배포 →',
  'Sun': '일',
  'Mon': '월',
  'Tue': '화',
  'Wed': '수',
  'Thu': '목',
  'Fri': '금',
  'Sat': '토',
  '+{n} more': '+{n}개 더',
  'Calendar →': '캘린더 →',
  'Openings Grove spotted': 'Grove가 찾은 기회',
  'live SERP': '실시간 검색 결과',
  'Queries you rank on page 2 for': '2페이지에 걸려 있는 검색어',
  '{n} impr': '노출 {n}회',
  'NEAR WIN': '근접',
  'Rank {rank} — a stronger page can reach page one.': '순위 {rank} — 더 강한 글이면 1페이지에 오를 수 있습니다.',
  'Search openings →': '검색 기회 →',
  'Idea studio →': '아이디어 스튜디오 →',
  'OVERALL': '종합',
  'STRATEGIC FIT': '전략 적합도',
  'MARKETING': '마케팅',
  'CRAFT': '완성도',
  'SAFETY': '안전성',
  'Quality gate →': '품질 게이트 →',
  'Analytics →': '분석 →',
  'Your own blog subdomain →': '내 블로그 서브도메인 →',

  /* ── landing · pricing, FAQ, closing ─────────────────────────────────── */
  'Plans': '요금제',
  'Start free. Pay when it’s working.': '무료로 시작하고, 효과를 본 뒤에 결제하세요.',
  'Verify your site and your first article is free — no card needed. Cancel any time and keep everything published.':
    '사이트 소유권을 확인하면 첫 글은 무료예요. 카드는 필요 없어요. 언제든 해지해도 발행한 글은 그대로 남습니다.',
  'In their words': '고객의 말',
  'What customers actually say.': '고객이 실제로 한 말.',
  'Every quote below was written by someone running Grove on their own domain, published with their permission, and left exactly as they wrote it.':
    '아래 문장은 모두 자신의 도메인에서 Grove를 쓰고 있는 분들이 직접 쓴 것이며, 동의를 받아 쓴 그대로 실었습니다.',
  'The honest FAQ.': '솔직한 FAQ.',
  'The questions skeptical founders actually ask before handing over their blog.':
    '블로그를 맡기기 전에 창업자들이 실제로 던지는 질문들입니다.',
  'Open dashboard →': '대시보드 열기 →',
  'Start free →': '무료로 시작하기 →',
  'Do I need WordPress or any hosting?': '워드프레스나 호스팅이 필요한가요?',
  'No. Grove hosts the blog for you at no extra cost. If you would rather it live on your own site, one script tag renders it inside anything — WordPress, Webflow, Framer, Shopify, Next.js. A publish webhook can also push every post into Zapier, Make or n8n.':
    '아니요. Grove가 추가 비용 없이 블로그를 호스팅해 드립니다. 내 사이트 안에 두고 싶다면 스크립트 태그 하나로 워드프레스, Webflow, Framer, Shopify, Next.js 어디에나 렌더링됩니다. 발행 웹훅으로 모든 글을 Zapier, Make, n8n으로 보낼 수도 있어요.',
  'Will the posts actually sound like me?': '정말 제 말투로 써 주나요?',
  'Grove reads the posts you have already written and drafts to match them. When something is off, correct it once and the correction carries into every draft after. Expect to steer the first few; after that it needs much less.':
    'Grove가 이미 쓰신 글을 읽고 그에 맞춰 초안을 씁니다. 어색한 부분은 한 번만 고쳐 주면 이후 모든 초안에 반영돼요. 처음 몇 편은 손이 가지만, 그다음부터는 훨씬 덜합니다.',
  'Isn’t AI content bad for SEO now?': '요즘 AI 콘텐츠는 SEO에 안 좋지 않나요?',
  'Thin, generic AI content is. Grove researches what already ranks for each keyword before it writes, and cites real sources — the goal is a page that deserves to rank, not more pages.':
    '얄팍하고 뻔한 AI 콘텐츠가 그렇습니다. Grove는 쓰기 전에 각 키워드에서 이미 상위에 오른 글을 조사하고 실제 출처를 인용합니다. 목표는 글을 더 많이 찍어내는 게 아니라 상위에 오를 자격이 있는 글입니다.',
  'Can I review posts before they go live?': '게시 전에 제가 검토할 수 있나요?',
  'Always. Approve every post yourself, or let Grove publish on its own once you trust it. You set this per site and can change it any time.':
    '언제든지요. 모든 글을 직접 승인할 수도 있고, 믿음이 생기면 Grove가 알아서 발행하게 둘 수도 있습니다. 사이트마다 설정하고 언제든 바꿀 수 있어요.',
  'What’s the catch with the subscription?': '구독에 숨은 조건이 있나요?',
  'None. Cancel any time and keep everything published — the posts are on your domain and they stay yours. No long contracts, no per-seat pricing.':
    '없습니다. 언제든 해지해도 발행한 글은 모두 남습니다. 글은 여러분의 도메인에 있고 여러분의 것입니다. 장기 계약도, 좌석당 요금도 없어요.',
  'How fast is the first post?': '첫 글은 얼마나 빨리 나오나요?',
  'Add your domain, verify you own it, and Grove starts researching straight away. The first draft usually lands in your queue within a few minutes, in the same sitting.':
    '도메인을 추가하고 소유권을 확인하면 Grove가 바로 조사를 시작합니다. 첫 초안은 보통 몇 분 안에, 자리에서 일어나기 전에 대기열에 도착합니다.',
  'Built with Grove': 'Grove로 만든 블로그',
  'Our blog runs on Grove.': '저희 블로그도 Grove로 돌아갑니다.',
  'Nobody wrote these posts for this page. Grove researched, wrote and published them to our own domain, and what you see below is the same embed snippet we hand you, rendering the same feed. Judge us on it.':
    '아래 글은 이 페이지를 위해 따로 쓴 것이 아닙니다. Grove가 조사하고 써서 저희 도메인에 발행한 글이고, 보이는 화면은 여러분에게 드리는 것과 똑같은 임베드 스니펫이 똑같은 피드를 그린 것입니다. 이걸로 판단해 주세요.',
  'Your next post starts here.': '다음 글은 여기서 시작합니다.',
  'Paste the section tonight. Wake up to a researched, written and published post on your own site.':
    '오늘 밤 섹션을 붙여 넣어 두세요. 일어나면 조사와 작성을 마치고 사이트에 발행된 글이 기다리고 있습니다.',
  'Your domain': '내 도메인',
  'Grow →': '키우기 →',
  // Fallback link inside the landing's blog widget — the crawlable route to
  // grove's own articles before embed.js replaces the container.
  'Read the blog': '블로그 보기',
  // MCP connect: browser-approved OAuth by default, keys only for headless agents.
  'Step 1 · Connect your agent':
    '1단계 · 에이전트 연결하기',
  'Paste one link, approve it in your browser':
    '링크 하나 붙여넣고, 브라우저에서 승인하기',
  'No key to make. Add grove to your agent with this link. The first time it connects, grove opens in your browser — click Allow and you’re done.':
    '키를 만들 필요가 없어요. 이 링크로 에이전트에 grove를 추가하세요. 처음 연결될 때 브라우저에서 grove가 열리고, 허용을 누르면 끝입니다.',
  'Claude Desktop or claude.ai: Settings → Connectors → Add custom connector, and paste the link.':
    'Claude Desktop 또는 claude.ai: 설정 → 커넥터 → 사용자 지정 커넥터 추가에서 링크를 붙여넣으세요.',
  'Claude Code — then run /mcp and choose Authenticate':
    'Claude Code — 그다음 /mcp를 실행하고 Authenticate를 선택하세요',
  'Cursor and other clients — mcp.json':
    'Cursor 및 기타 클라이언트 — mcp.json',
  'Then ask it to “import the new grove articles”.':
    '그런 다음 “새 grove 글을 가져와 줘”라고 요청하세요.',
  'Headless · create a key':
    '헤드리스 · 키 만들기',
  'Headless · connect with the key':
    '헤드리스 · 키로 연결하기',
  'Step 2 · Let it work':
    '2단계 · 작동시키기',
  'Advanced · no browser':
    '고급 · 브라우저 없이',
  'Use an API key instead':
    '대신 API 키 사용하기',
  'For CI jobs and scripts that can’t open a browser to approve the connection.':
    '연결을 승인할 브라우저를 열 수 없는 CI 작업이나 스크립트용입니다.',
  'Run it in the repository that holds your blog, then run /mcp inside Claude Code and choose Authenticate.':
    '블로그가 있는 저장소에서 실행한 뒤, Claude Code 안에서 /mcp를 실행하고 Authenticate를 선택하세요.',
  'Add it to your mcp.json. Your client shows a sign-in prompt the first time it connects.':
    'mcp.json에 추가하세요. 처음 연결할 때 클라이언트가 로그인 안내를 보여 줍니다.',
  'Settings → Connectors → Add custom connector, and paste the link.':
    '설정 → 커넥터 → 사용자 지정 커넥터 추가에서 링크를 붙여넣으세요.',
  'If you already have a content layer — MDX in a repo, a CMS, your own pipeline — grove can hand finished articles straight to your coding agent over MCP, into the blog you already run. No embed script, no second blog beside the first. It’s one link, and it’s easiest now, while that repo is open.':
    '이미 콘텐츠 레이어가 있다면 — 저장소의 MDX, CMS, 직접 만든 파이프라인 — grove가 완성된 글을 MCP로 코딩 에이전트에 바로 넘겨 지금 운영 중인 블로그에 넣어 줍니다. 임베드 스크립트도, 그 옆에 생기는 두 번째 블로그도 없어요. 링크 하나면 되고, 저장소를 열어 둔 지금이 가장 쉽습니다.',
  '1 · Add grove to your agent':
    '1 · 에이전트에 grove 추가하기',
  '2 · Approve it in your browser':
    '2 · 브라우저에서 승인하기',
  'The first time it connects, grove opens in your browser. Click Allow — there’s no key to copy. Then ask it to {ask}.':
    '처음 연결될 때 브라우저에서 grove가 열립니다. 허용을 누르세요 — 복사할 키는 없어요. 그런 다음 {ask}라고 요청하면 됩니다.',
  'Continue to my dashboard →':
    '대시보드로 이동 →',
  'Approved agents show up in {link}, where you can disconnect one and see what your layer has actually taken.':
    '승인한 에이전트는 {link}에 표시되며, 거기서 연결을 끊거나 레이어가 실제로 가져간 글을 확인할 수 있습니다.',
};
