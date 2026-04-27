const state = {
  avatarUrl: "",
  language: "en",
};

const els = {
  push: document.getElementById("pushPreview"),
  avatar: document.getElementById("avatarPreview"),
  title: document.getElementById("titlePreview"),
  message: document.getElementById("messagePreview"),
  time: document.getElementById("timePreview"),
  language: document.getElementById("language"),
  titleInput: document.getElementById("titleInput"),
  messageInput: document.getElementById("messageInput"),
  timeInput: document.getElementById("timeInput"),
  widthInput: document.getElementById("widthInput"),
  avatarSize: document.getElementById("avatarSize"),
  fontSize: document.getElementById("fontSize"),
  avatarInput: document.getElementById("avatarInput"),
  resetAvatar: document.getElementById("resetAvatar"),
  savePng: document.getElementById("savePng"),
};

const translations = {
  en: {
    title: "Title",
    message: "$X,XXX USD has been credited to your VISA **** card. Current balance: $XX,XXX USD",
    time: "now",
  },
  ar: {
    title: "العنوان",
    message: "$X,XXX USD has been credited to your VISA **** card. Current balance: $XX,XXX USD",
    time: "الآن",
  },
};

function defaultAvatarDataUrl(size = 96) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const scale = size / 96;

  ctx.fillStyle = "#fbfbfb";
  roundedRect(ctx, 0, 0, size, size, 24 * scale);
  ctx.fill();

  ctx.strokeStyle = "rgba(0,0,0,.18)";
  ctx.lineWidth = 1 * scale;
  for (let i = 13; i < 96; i += 14) {
    ctx.beginPath();
    ctx.moveTo(i * scale, 0);
    ctx.lineTo(i * scale, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * scale);
    ctx.lineTo(size, i * scale);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(0,0,0,.24)";
  ctx.beginPath();
  ctx.arc(48 * scale, 48 * scale, 28 * scale, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(48 * scale, 48 * scale, 14 * scale, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(16 * scale, 48 * scale);
  ctx.lineTo(80 * scale, 48 * scale);
  ctx.moveTo(48 * scale, 16 * scale);
  ctx.lineTo(48 * scale, 80 * scale);
  ctx.stroke();

  return canvas.toDataURL("image/png");
}

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function setDefaults(language) {
  const value = translations[language];
  els.titleInput.value = value.title;
  els.messageInput.value = value.message;
  els.timeInput.value = value.time;
}

function updatePreview() {
  const isArabic = state.language === "ar";
  els.push.dir = isArabic ? "rtl" : "ltr";
  els.push.lang = state.language;
  els.title.textContent = els.titleInput.value || " ";
  els.message.textContent = els.messageInput.value || " ";
  els.time.textContent = els.timeInput.value || " ";
  els.avatar.src = state.avatarUrl || defaultAvatarDataUrl();
  document.documentElement.style.setProperty("--push-width", `${els.widthInput.value}px`);
  document.documentElement.style.setProperty("--avatar-size", `${els.avatarSize.value}px`);
  document.documentElement.style.setProperty("--font-size", `${els.fontSize.value}px`);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapText(ctx, text, maxWidth) {
  const paragraphs = text.split(/\n/);
  const lines = [];

  paragraphs.forEach((paragraph, paragraphIndex) => {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (!words.length) {
      lines.push("");
      return;
    }

    let line = "";
    words.forEach((word) => {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        line = candidate;
        return;
      }

      if (line) lines.push(line);
      line = word;
    });
    if (line) lines.push(line);
    if (paragraphIndex < paragraphs.length - 1) lines.push("");
  });

  return lines;
}

async function saveScreenshot() {
  const width = Number(els.widthInput.value);
  const avatarSize = Number(els.avatarSize.value);
  const fontSize = Number(els.fontSize.value);
  const isArabic = state.language === "ar";
  const gap = width <= 420 ? 14 : 22;
  const padX = width <= 420 ? 18 : 29;
  const padTop = width <= 420 ? 24 : 36;
  const padBottom = width <= 420 ? 20 : 28;
  const titleSize = fontSize + 8;
  const textX = isArabic ? padX : padX + avatarSize + gap;
  const textWidth = width - avatarSize - gap - padX * 2;

  const measure = document.createElement("canvas").getContext("2d");
  measure.font = `400 ${fontSize}px -apple-system, BlinkMacSystemFont, Segoe UI, Arial`;
  const messageLines = wrapText(measure, els.messageInput.value || " ", textWidth);
  const messageLineHeight = fontSize * 1.18;
  const contentHeight = Math.max(avatarSize, titleSize + 8 + messageLines.length * messageLineHeight);
  const height = Math.max(158, Math.ceil(padTop + contentHeight + padBottom));
  const scale = Math.max(2, Math.ceil(window.devicePixelRatio || 1));
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  roundedRect(ctx, 0, 0, width, height, Math.min(43, height / 2));
  ctx.fillStyle = "rgba(255,255,255,.92)";
  ctx.fill();

  const avatarX = isArabic ? width - padX - avatarSize : padX;
  const avatar = await loadImage(state.avatarUrl || defaultAvatarDataUrl(160));
  const avatarY = (height - avatarSize) / 2;
  ctx.save();
  roundedRect(ctx, avatarX, avatarY, avatarSize, avatarSize, avatarSize * .27);
  ctx.clip();
  drawCoverImage(ctx, avatar, avatarX, avatarY, avatarSize, avatarSize);
  ctx.restore();

  ctx.textBaseline = "top";
  ctx.direction = isArabic ? "rtl" : "ltr";
  ctx.textAlign = isArabic ? "right" : "left";
  ctx.fillStyle = "#08090a";
  ctx.font = `800 ${titleSize}px -apple-system, BlinkMacSystemFont, Segoe UI, Arial`;
  const titleX = isArabic ? width - padX - avatarSize - gap : textX;
  const titleMax = textWidth - Math.max(48, measureText(fontSize, els.timeInput.value || " "));
  const title = trimToWidth(ctx, els.titleInput.value || " ", Math.max(40, titleMax));
  ctx.fillText(title, titleX, padTop);

  ctx.fillStyle = "rgba(0,0,0,.18)";
  ctx.font = `400 ${fontSize}px -apple-system, BlinkMacSystemFont, Segoe UI, Arial`;
  ctx.textAlign = isArabic ? "left" : "right";
  const timeX = isArabic ? padX : width - padX;
  ctx.fillText(els.timeInput.value || " ", timeX, padTop + 2);

  ctx.fillStyle = "#24262a";
  ctx.font = `400 ${fontSize}px -apple-system, BlinkMacSystemFont, Segoe UI, Arial`;
  ctx.textAlign = isArabic ? "right" : "left";
  const bodyX = isArabic ? width - padX - avatarSize - gap : textX;
  let y = padTop + titleSize * .92 + 8;
  messageLines.forEach((line) => {
    ctx.fillText(line, bodyX, y);
    y += messageLineHeight;
  });

  const link = document.createElement("a");
  link.download = "push-screenshot.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function measureText(fontSize, text) {
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.font = `400 ${fontSize}px -apple-system, BlinkMacSystemFont, Segoe UI, Arial`;
  return ctx.measureText(text).width;
}

function trimToWidth(ctx, text, width) {
  if (ctx.measureText(text).width <= width) return text;
  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}...`).width > width) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}...`;
}

function drawCoverImage(ctx, img, x, y, width, height) {
  const ratio = Math.max(width / img.width, height / img.height);
  const drawWidth = img.width * ratio;
  const drawHeight = img.height * ratio;
  ctx.drawImage(img, x + (width - drawWidth) / 2, y + (height - drawHeight) / 2, drawWidth, drawHeight);
}

["input", "change"].forEach((eventName) => {
  [els.titleInput, els.messageInput, els.timeInput, els.widthInput, els.avatarSize, els.fontSize].forEach((el) => {
    el.addEventListener(eventName, updatePreview);
  });
});

els.language.addEventListener("change", () => {
  state.language = els.language.value;
  setDefaults(state.language);
  updatePreview();
});

els.avatarInput.addEventListener("change", () => {
  const file = els.avatarInput.files && els.avatarInput.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    state.avatarUrl = reader.result;
    updatePreview();
  };
  reader.readAsDataURL(file);
});

els.resetAvatar.addEventListener("click", () => {
  state.avatarUrl = "";
  els.avatarInput.value = "";
  updatePreview();
});

els.savePng.addEventListener("click", () => {
  saveScreenshot().catch((error) => {
    console.error(error);
    alert("Could not save screenshot.");
  });
});

updatePreview();
