# rm_link.py — 로보메이커스 웹 에디터 ↔ 허브 데이터 링크
#
# 웹 에디터(AI 카메라, 웹 게임패드)가 Pybricks stdin 으로 보내는
# 한 줄짜리 프레임을 읽어 보관합니다.
#
#   프레임 형식:  <키>:<정수>,<정수>,...\n
#     H:  손      [감지, 제스처ID, X, Y, 손가락수]
#     P:  스켈레톤 [감지, 코X, 코Y, 왼손들기, 오른손들기, 몸중심X, 어깨기울기, 양팔벌림]
#     G:  게임패드 [LX, LY, RX, RY, LT, RT, 버튼비트, 방향키]
#
# 값은 읽을 때마다 update() 가 자동 호출되므로 블록에서 따로 부를 필요가 없습니다.

# ※ BOOST Move Hub 는 펌웨어에 stdin(usys/uselect) 이 없어서, Pybricks 4.0 이상의
#   AppData(앱 → 허브 버퍼)로 같은 값을 받습니다. 웹 에디터(js/applink.js)가 아래 _LAYOUT 과
#   똑같은 자리에 쓰고, 값마다 맨 앞 칸의 카운터를 올려 줍니다 (카운터가 바뀌면 새 프레임).

try:
    from sys import stdin
    from select import poll
except ImportError:  # 예전 Pybricks (u- 접두사 모듈)
    try:
        from usys import stdin
        from uselect import poll
    except ImportError:  # BOOST Move Hub: stdin 없음 → AppData 사용
        stdin = None
from pybricks.tools import StopWatch

_data = {}
_time = {}
_clock = StopWatch()

# 이 시간(ms) 동안 새 프레임이 없으면 값이 끊긴 것으로 봅니다 (느린 PC 의 AI 계산 고려).
TIMEOUT = 1500


if stdin is not None:
    _poll = poll()
    _poll.register(stdin)
    _buf = []

    def update(key=None):
        global _buf
        n = 0
        while n < 256 and _poll.poll(0):
            n += 1
            c = stdin.read(1)
            if c == "\n":
                line = "".join(_buf)
                _buf = []
                if len(line) > 2 and line[1] == ":":
                    try:
                        _data[line[0]] = [int(v) for v in line[2:].split(",")]
                        _time[line[0]] = _clock.time()
                    except ValueError:
                        pass
            elif c != "\r":
                if len(_buf) < 160:
                    _buf.append(c)
                else:
                    _buf = []
else:
    try:
        from pybricks.messaging import AppData
    except ImportError:
        from pybricks.tools import AppData

    # (키, 값 개수) — js/applink.js 의 APP_LAYOUT 과 반드시 같아야 합니다.
    # 한 칸 = 16비트(부호 있음, 리틀엔디언). 각 키 맨 앞 1칸 = 카운터.
    _LAYOUT = (("H", 5), ("P", 8), ("O", 16), ("T", 2), ("C", 4), ("K", 20), ("G", 8))
    _OFF = {}
    _seen = {}
    _n = 0
    for _k, _c in _LAYOUT:
        _OFF[_k] = (_n, _c)
        _seen[_k] = 0
        _n += 2 * (1 + _c)
    _app = AppData([(0, _n)])

    def update(key=None):
        r = _OFF.get(key)
        if r is None:
            return
        b = _app.get_bytes(0)
        o = r[0]
        cnt = b[o] | (b[o + 1] << 8)
        if cnt != _seen[key]:
            _seen[key] = cnt
            v = []
            for i in range(r[1]):
                x = b[o + 2 + 2 * i] | (b[o + 3 + 2 * i] << 8)
                v.append(x - 65536 if x > 32767 else x)
            _data[key] = v
            _time[key] = _clock.time()


def fresh(key):
    """해당 키의 프레임이 최근 TIMEOUT 안에 들어왔으면 True."""
    update(key)
    t = _time.get(key)
    return t is not None and _clock.time() - t < TIMEOUT


def get(key, index, default=0):
    """키의 index 번째 값을 돌려줍니다. 끊겼거나 없으면 default."""
    if not fresh(key):
        return default
    v = _data.get(key)
    if v is None or index >= len(v):
        return default
    return v[index]


def values(key):
    """키의 전체 값 목록 (끊겼으면 빈 목록)."""
    if not fresh(key):
        return []
    return list(_data.get(key, []))
