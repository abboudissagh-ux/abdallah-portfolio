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


  // Local interactive career terminal: commands only render portfolio information.
  const output = document.getElementById("consoleOutput");
  const form = document.getElementById("consoleForm");
  const commandInput = document.getElementById("consoleInput");
  const commandData = {
    help: ["AVAILABLE COMMANDS", "about       — profile and approach", "skills      — technical focus areas", "experience  — training and work path", "projects    — selected technical work", "contact     — ways to connect", "clear       — clear terminal output"],
    about: ["PROFILE / ABDALLAH GHARAIBEH", "Cybersecurity graduate based in Irbid, Jordan.", "Focused on SOC operations, digital forensics and offensive security practice.", "I value careful investigation, responsible testing and clear technical documentation."],
    skills: ["TECHNICAL FOCUS", "OFFENSIVE  / Nmap · Burp Suite · Metasploit · network reconnaissance", "SOC & DETECTION  / Wazuh · Splunk · Sysmon · alert investigation", "DFIR  / Autopsy · FTK Imager · Volatility · Windows artifacts", "SCRIPTING & DATA  / Python · Bash · SQL · Excel · Tableau", "Exposure and proficiency vary; these reflect training and practical lab use."],
    experience: ["EXPERIENCE / LEARNING PATH", "Freelance — Cybersecurity Instructor & Trainer", "DarbTech — Cyber Operations & Digital Forensics training (ongoing)", "GreenCircle — SOC Analyst Tier 1 practical on-the-job training", "GreenCircle — Penetration Testing practical training", "Correlation One — Advanced Data Analytics training"],
    projects: ["SELECTED PROJECTS", "01 / AI-Powered Network Monitoring & Threat Detection — concept", "02 / Automated Vulnerability Scanner — Python tool", "03 / SOC Monitoring Lab — Wazuh, Security Onion, Sysmon", "04 / AI Cybersecurity Assistant — terminal prototype concept", "05 / Hybrid Encryption Tool — educational cryptography project", "Use the Projects section below for full descriptions."],
    contact: ["ESTABLISH CONTACT", "Email: abboudissagh@gmail.com", "Phone: +962 772 376 383", "GitHub: github.com/abboudissagh-ux", "TryHackMe: tryhackme.com/p/abboudgh"]
  };
  const runCommand = (raw) => {
    if (!output) return;
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === "clear") { output.innerHTML = '<p class="console-muted">Terminal cleared. Type <b>help</b> to continue.</p>'; return; }
    const lines = commandData[cmd];
    const echo = document.createElement("p");
    echo.innerHTML = '<span class="console-prompt">abdallah@sec:~$</span> ';
    const commandText = document.createElement("span");
    commandText.textContent = raw.trim();
    echo.appendChild(commandText);
    output.appendChild(echo);
    if (!lines) {
      const error = document.createElement("div");
      error.className = "console-result";
      error.textContent = "Command not found: " + cmd + ". Type help to see available commands.";
      output.appendChild(error);
    } else {
      const result = document.createElement("div");
      result.className = "console-result";
      lines.forEach((line, index) => {
        if (index === 0) {
          const strong = document.createElement("strong");
          strong.textContent = line;
          result.appendChild(strong);
        } else {
          const row = document.createElement("div");
          row.textContent = line;
          result.appendChild(row);
        }
      });
      output.appendChild(result);
    }
    output.scrollTop = output.scrollHeight;
  };
  if (form) form.addEventListener("submit", (event) => {
    event.preventDefault();
    runCommand(commandInput.value);
    commandInput.value = "";
    commandInput.focus();
  });
  document.querySelectorAll("[data-command]").forEach(button => {
    button.addEventListener("click", () => {
      const cmd = button.dataset.command;
      runCommand(cmd);
      if (commandInput) commandInput.focus();
    });
  });


  // Add compact, colour-coded visual marks to each tool chip.
  const toolMarks = {
    "Nmap":"⌖","Metasploit":"⚡","Burp Suite":"◈","SQLmap":"⌘","Hydra":"♜","Gobuster":"⌕","Responder":"↯","Zenmap":"◎",
    "Wazuh":"◉","Splunk":"▥","QRadar":"◌","Security Onion":"⬡","Suricata":"✳","Snort":"⌁","OSSEC":"◍","Sysmon":"⌘",
    "Autopsy":"⌕","FTK Imager":"▧","Volatility":"◒","KAPE":"▣","ExifTool":"◇","Event Viewer":"▤","Wireshark":"≋",
    "Python":"◆","Bash":"$_","SQL":"▦","C":"C","Excel":"▤","Tableau":"▥",
    "ISO/IEC 27001":"✓","NIST":"⬡","SOC Operations":"◉","Incident Response":"↯"
  };
  document.querySelectorAll(".skill-list span").forEach((chip) => {
    const symbol = document.createElement("span");
    symbol.className = "tool-symbol";
    symbol.setAttribute("aria-hidden", "true");
    symbol.textContent = toolMarks[chip.textContent.trim()] || "◆";
    chip.prepend(symbol);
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
