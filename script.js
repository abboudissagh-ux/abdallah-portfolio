(() => {
  const intro = document.getElementById("intro");
  const video = document.getElementById("introVideo");
  const skip = document.getElementById("skipIntro");
  const sound = document.getElementById("soundToggle");
  const progress = document.getElementById("introProgress");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const closeIntro = () => {
    intro.classList.add("done");
    document.body.classList.remove("intro-active");
    try { sessionStorage.setItem("abdallahIntroSeen", "1"); } catch (_) {}
    video.pause();
  };

  let alreadySeen = false;
  try { alreadySeen = sessionStorage.getItem("abdallahIntroSeen") === "1"; } catch (_) {}
  if (alreadySeen || reduceMotion) {
    closeIntro();
  } else {
    video.addEventListener("timeupdate", () => {
      if (video.duration) progress.style.width = `${(video.currentTime / video.duration) * 100}%`;
    });
    video.addEventListener("ended", closeIntro);
    video.addEventListener("error", () => setTimeout(closeIntro, 1800), { once: true });
    const playPromise = video.play();
    if (playPromise && playPromise.catch) playPromise.catch(() => setTimeout(closeIntro, 2200));
    const fallback = setTimeout(closeIntro, 16000);
    skip.addEventListener("click", () => { clearTimeout(fallback); closeIntro(); });
  }
  skip.addEventListener("click", closeIntro);
  sound.addEventListener("click", () => {
    video.muted = !video.muted;
    sound.textContent = video.muted ? "SOUND OFF" : "SOUND ON";
  });

  const langSwitch = document.getElementById("langSwitch");
  let language = "en";
  const setLanguage = (next) => {
    language = next;
    document.documentElement.lang = next;
    document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
    langSwitch.textContent = next === "en" ? "عربي" : "EN";
    document.querySelectorAll("[data-en][data-ar]").forEach((el) => {
      el.innerHTML = el.dataset[next];
    });
    document.title = next === "ar" ? "عبدالله غرايبة — ABDALLAH.SEC" : "ABDALLAH.SEC — Abdallah Gharaibeh";
  };
  langSwitch.addEventListener("click", () => setLanguage(language === "en" ? "ar" : "en"));

  const menuToggle = document.getElementById("menuToggle");
  const nav = document.querySelector(".main-nav");
  menuToggle.addEventListener("click", () => nav.classList.toggle("open"));
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(el => observer.observe(el));
  document.getElementById("year").textContent = new Date().getFullYear();
})();
