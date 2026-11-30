const form = document.querySelector("#application-form");
const nameInput = document.querySelector("#mail-name");
const domain = document.querySelector("#domain").textContent;
const nameError = document.querySelector("#name-error");
const previewName = document.querySelector("#preview-name");
const recipient = document.querySelector("#recipient");
const mailBody = document.querySelector("#mail-body");
const copyButton = document.querySelector("#copy-body");
const copyStatus = document.querySelector("#copy-status");
const sendStatus = document.querySelector("#send-status");
const initialStatus = sendStatus.textContent;
const mailSubject = document.querySelector("#mail-subject").textContent;
const mailto = "mailto:" + recipient.textContent.trim();
const atom = /^[a-z0-9!#$%&'*+/=?^_\x60{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_\x60{|}~-]+)*$/i;

function requestedName() {
  const value = nameInput.value.trim();
  const name = value.toLowerCase().endsWith(domain) ? value.slice(0, -domain.length) : value;
  return name.length <= 64 && atom.test(name) ? name : "";
}

function updateDraft() {
  const name = requestedName();
  previewName.textContent = name || "yourname";
  mailBody.textContent = "我想申请 " + (name || "[邮箱名]") + domain + "。请通过此邮箱联系我。";
  recipient.href = mailto + "?subject=" + encodeURIComponent(mailSubject) + "&body=" + encodeURIComponent(mailBody.textContent);
}

nameInput.addEventListener("input", () => {
  nameError.hidden = true;
  nameInput.removeAttribute("aria-invalid");
  sendStatus.textContent = initialStatus;
  copyStatus.textContent = "";
  updateDraft();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!requestedName()) {
    nameError.textContent = "请填写最长 64 个字符的英文邮箱名。可以使用数字和常用邮箱符号，点号须放在两个字符之间。";
    nameError.hidden = false;
    nameInput.setAttribute("aria-invalid", "true");
    nameInput.focus();
    return;
  }
  updateDraft();
  sendStatus.textContent = "申请邮件已备好。请在邮件应用中确认发送，或使用下方的手动发送方式。";
  recipient.click();
});

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(mailBody.textContent);
    copyStatus.textContent = "正文已复制";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(mailBody);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = "正文已选中，可手动复制。";
  }
});

updateDraft();
copyButton.hidden = false;
form.hidden = false;
