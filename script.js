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


  // Crisp inline SVG marks: recognizable security motifs, not emoji glyphs.
  const iconPaths = {
    crosshair:'<circle cx="12" cy="12" r="7"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M9 12h6m-3-3v6"/>',
    bolt:'<path d="M13 2 5 13h6l-1 9 9-12h-6l1-8Z"/>',
    shield:'<path d="M12 2 20 5v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5l8-3Z"/><path d="m8.5 12 2.2 2.2 4.8-5"/>',
    scan:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4m10 6h-4M12 22v-4M2 12h4"/>',
    terminal:'<path d="m4 7 5 5-5 5m8 0h8"/>',
    network:'<circle cx="6" cy="7" r="2"/><circle cx="18" cy="7" r="2"/><circle cx="12" cy="18" r="2"/><path d="m8 8 3 8m5-8-3 8M8 7h8"/>',
    database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    bug:'<path d="M9 8 7 5m8 3 2-3M5 12H2m20 0h-3M5 18H2m20 0h-3M12 3v2"/><rect x="7" y="7" width="10" height="14" rx="5"/><path d="M7 12h10m-5-5v14"/>',
    file:'<path d="M6 2h8l5 5v15H6z"/><path d="M14 2v6h5M9 13h7m-7 4h7"/>',
    eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    code:'<path d="m8 8-5 4 5 4m8-8 5 4-5 4m-2-11-4 14"/>',
    lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
    pulse:'<path d="M2 12h4l3-7 5 14 3-7h5"/>'
  };
  const toolIcons = {
    "Nmap":"crosshair","Metasploit":"bolt","Burp Suite":"shield","SQLmap":"database","Hydra":"lock","Gobuster":"search","Responder":"network","Zenmap":"scan",
    "Wazuh":"shield","Splunk":"pulse","QRadar":"scan","Security Onion":"network","Suricata":"eye","Snort":"bug","OSSEC":"shield","Sysmon":"pulse",
    "Autopsy":"search","FTK Imager":"file","Volatility":"pulse","KAPE":"file","ExifTool":"eye","Event Viewer":"file","Wireshark":"network",
    "Python":"code","Bash":"terminal","SQL":"database","C":"code","Excel":"database","Tableau":"pulse",
    "ISO/IEC 27001":"lock","NIST":"shield","SOC Operations":"scan","Incident Response":"pulse"
  };
  const makeIcon = (name, className) => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", className);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.7");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.innerHTML = iconPaths[name] || iconPaths.shield;
    return svg;
  };
  document.querySelectorAll(".skill-list span").forEach((chip) => {
    const symbol = makeIcon(toolIcons[chip.textContent.trim()] || "shield", "tool-symbol");
    chip.prepend(symbol);
  });
  const contactIcons = { "symbol-email":"file", "symbol-phone":"pulse", "symbol-github":"code", "symbol-thm":"shield" };
  document.querySelectorAll(".contact-symbol").forEach((node) => {
    const key = Object.keys(contactIcons).find((item) => node.classList.contains(item));
    if (key) {
      node.textContent = "";
      node.appendChild(makeIcon(contactIcons[key], "contact-svg"));
    }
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
