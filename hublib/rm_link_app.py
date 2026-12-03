# rm_link_app.py — BOOST Move Hub 용 초경량 데이터 링크 (Pybricks 4.0+ AppData)
#
# Move Hub 는 RAM 이 매우 작아서 rm_link.py 대신 이 파일이 'rm_link' 이름으로 들어갑니다.
# get / values / fresh 는 rm_link.py 와 똑같이 쓸 수 있고, 값은 필요할 때 버퍼에서 바로 읽습니다
# (딕셔너리·리스트 복사 없음). 값 배치는 js/applink.js 의 APP_LAYOUT 과 같아야 합니다:
#   키 H P O T C K G / 값 개수 5 8 16 2 4 20 8 / 한 칸 = 16비트(부호 있음, 리틀엔디언)
#   각 키 맨 앞 1칸 = 카운터 (바뀌면 새 프레임)
from pybricks.tools import StopWatch
try:
    from pybricks.messaging import AppData
except ImportError:
    from pybricks.tools import AppData

_K = "HPOTCKG"
_N = (5, 8, 16, 2, 4, 20, 8)
_F = (0, 12, 30, 64, 70, 80, 122)
_app = AppData([(0, 140)])
_c = StopWatch()
_s = [0] * 7
_t = [-9999] * 7


def update(key=None):
    pass


def fresh(key):
    i = _K.find(key)
    if i < 0:
        return False
    o = _F[i]
    n = _app.get_bytes(0, o) | (_app.get_bytes(0, o + 1) << 8)
    t = _c.time()
    if n != _s[i]:
        _s[i] = n
        _t[i] = t
    return t - _t[i] < 1500


def _v(i, k):
    o = _F[i] + 2 + 2 * k
    x = _app.get_bytes(0, o) | (_app.get_bytes(0, o + 1) << 8)
    return x - 65536 if x > 32767 else x


def get(key, index, default=0):
    if not fresh(key):
        return default
    i = _K.find(key)
    if index >= _N[i]:
        return default
    return _v(i, index)


def values(key):
    if not fresh(key):
        return []
    i = _K.find(key)
    return [_v(i, k) for k in range(_N[i])]
