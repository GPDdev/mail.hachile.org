import { contactAddress, domain, requestedName } from "./fields.mjs";

const form = document.querySelector("#application-form");
const nameInput = document.querySelector("#mail-name");
const contactInput = document.querySelector("#contact-email");
const submitButton = form.querySelector("button[type=submit]");
const submitLabel = document.querySelector("#submit-label");
const nameError = document.querySelector("#name-error");
const previewName = document.querySelector("#preview-name");
const recipient = document.querySelector("#recipient");
const mailBody = document.querySelector("#mail-body");
const copyButton = document.querySelector("#copy-body");
const copyStatus = document.querySelector("#copy-status");
const sendStatus = document.querySelector("#send-status");
const mailSubject = document.querySelector("#mail-subject").textContent;
const mailto = "mailto:" + recipient.textContent.trim();
const endpoint = "https://mail-api.hachile.org/api/applications";
let application;

function updateDraft() {
  const name = requestedName(nameInput.value);
  previewName.textContent = name || "yourname";
  mailBody.textContent = "我想申请 " + (name || "[邮箱名]") + domain + "。请通过此邮箱联系我。";
  recipient.href = mailto + "?subject=" + encodeURIComponent(mailSubject) + "&body=" + encodeURIComponent(mailBody.textContent);
}

form.addEventListener("input", () => {
  nameError.hidden = true;
  nameInput.removeAttribute("aria-invalid");
  contactInput.setCustomValidity("");
  sendStatus.textContent = "";
  sendStatus.removeAttribute("data-state");
  submitButton.disabled = false;
  submitLabel.textContent = "提交申请";
  copyStatus.textContent = "";
  updateDraft();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;
  const name = requestedName(nameInput.value);
  const contact = contactAddress(contactInput.value);
  if (!name) {
    nameError.textContent = "请填写最长 64 个字符的英文邮箱名。可以使用数字和常用邮箱符号，点号须放在两个字符之间。";
    nameError.hidden = false;
    nameInput.setAttribute("aria-invalid", "true");
    nameInput.focus();
    return;
  }
  if (!contact) {
    contactInput.setCustomValidity("请填写完整的联系邮箱。");
    contactInput.reportValidity();
    return;
  }
  if (!application || application.name !== name || application.contact !== contact) {
    application = { name, contact, reference: crypto.randomUUID() };
  }

  submitButton.disabled = true;
  nameInput.readOnly = true;
  contactInput.readOnly = true;
  submitLabel.textContent = "正在提交…";
  sendStatus.textContent = "";
  form.setAttribute("aria-busy", "true");
  let accepted = false;
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(application),
      signal: AbortSignal.timeout(20000),
    });
    if (response.status === 429) {
      sendStatus.textContent = "提交较频繁，请在一分钟后重试。";
    } else {
      const result = await response.json();
      accepted = response.status === 202 && result.accepted === true && result.reference === application.reference;
      if (!accepted) throw new Error("unconfirmed");
      sendStatus.textContent = "申请已提交。后续开通安排会发到 " + contact + "。";
    }
  } catch {
    sendStatus.textContent = "暂时无法确认提交结果。你可以稍后重试，或使用下方的手动发送方式。";
  } finally {
    form.removeAttribute("aria-busy");
    nameInput.readOnly = false;
    contactInput.readOnly = false;
    sendStatus.dataset.state = accepted ? "success" : "error";
    submitButton.disabled = accepted;
    submitLabel.textContent = accepted ? "已提交申请" : "提交申请";
  }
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
