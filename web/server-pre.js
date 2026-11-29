/* Team Flow 서버 모드 (1) · 다른 화면 스크립트보다 먼저 읽습니다.
   서버로 열었을 때(config.js 가 있을 때)만 동작해요. 파일로 열면 아무 일도 하지 않아 기존 시연 그대로입니다.
   - 로그인 확인이 끝날 때까지 화면을 잠깐 가립니다.
   - 한 브라우저에서 여러 계정으로 로그인해도 저장 칸이 섞이지 않도록 계정마다 나눕니다. */
(function () {
  if (!window.TF_SERVER) return;
  document.documentElement.classList.add("tf-server", "tf-booting");
  const KEY = "teamflow-missions-v2";
  const P = Storage.prototype,
    get = P.getItem,
    set = P.setItem,
    rem = P.removeItem;
  const uid = (s) => {
    try {
      return get.call(s, "tf-uid") || "guest";
    } catch {
      return "guest";
    }
  };
  const map = (s, k) => (k === KEY ? `${KEY}:${uid(s)}` : k);
  P.getItem = function (k) {
    return get.call(this, map(this, k));
  };
  P.setItem = function (k, v) {
    return set.call(this, map(this, k), v);
  };
  P.removeItem = function (k) {
    return rem.call(this, map(this, k));
  };
})();
