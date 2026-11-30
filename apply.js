import { contactAddress, requestedName } from "./fields.mjs";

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
const draftTemplate = mailBody.textContent;
const idleLabel = submitLabel.textContent;
const mailto = "mailto:" + recipient.textContent.trim();
const endpoint = "https://mail-api.hachile.org/api/applications";
const messages = document.documentElement.lang === "en" ? {
  draftName: "[name]",
  missingName: "Enter the name you want before @hachile.org.",
  invalidName: "Use up to 64 characters for the name. Letters A–Z, numbers and common email symbols are allowed. A dot must come between two other characters.",
  invalidContact: "Enter a complete contact email address.",
  sending: "Submitting…",
  sent: "Application submitted",
  success: email => "Application submitted. We’ll email " + email + " when mailbox hosting is ready.",
  rateLimited: "Please wait a minute before trying again.",
  unconfirmed: "We couldn’t confirm your submission. Try again later or use “Apply by email” below.",
  copied: "Message copied.",
  selected: "Message selected. You can copy it now.",
} : {
  draftName: "[邮箱名]",
  missingName: "请填写想申请的邮箱名。",
  invalidName: "请填写最长 64 个字符的英文邮箱名。可以使用数字和常用邮箱符号，点号须放在两个字符之间。",
  invalidContact: "请填写完整的联系邮箱。",
  sending: "正在提交…",
  sent: "已提交申请",
  success: email => "申请已提交。后续开通安排会发到 " + email + "。",
  rateLimited: "提交较频繁，请在一分钟后重试。",
  unconfirmed: "暂时无法确认提交结果。你可以稍后重试，或使用下方的手动发送方式。",
  copied: "正文已复制",
  selected: "正文已选中，可手动复制。",
};
let application;

function updateDraft() {
  const name = requestedName(nameInput.value);
  previewName.textContent = name || "yourname";
  mailBody.textContent = name ? draftTemplate.replace(messages.draftName, () => name) : draftTemplate;
  recipient.href = mailto + "?subject=" + encodeURIComponent(mailSubject) + "&body=" + encodeURIComponent(mailBody.textContent);
}

nameInput.addEventListener("invalid", () => nameInput.setCustomValidity(messages.missingName));
contactInput.addEventListener("invalid", () => contactInput.setCustomValidity(messages.invalidContact));

form.addEventListener("input", () => {
  nameError.hidden = true;
  nameInput.removeAttribute("aria-invalid");
  nameInput.setCustomValidity("");
  contactInput.setCustomValidity("");
  sendStatus.textContent = "";
  sendStatus.removeAttribute("data-state");
  submitButton.disabled = false;
  submitLabel.textContent = idleLabel;
  copyStatus.textContent = "";
  updateDraft();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;
  const name = requestedName(nameInput.value);
  const contact = contactAddress(contactInput.value);
  if (!name) {
    nameError.textContent = messages.invalidName;
    nameError.hidden = false;
    nameInput.setAttribute("aria-invalid", "true");
    nameInput.focus();
    return;
  }
  if (!contact) {
    contactInput.setCustomValidity(messages.invalidContact);
    contactInput.reportValidity();
    return;
  }
  if (!application || application.name !== name || application.contact !== contact) {
    application = { name, contact, reference: crypto.randomUUID() };
  }

  submitButton.disabled = true;
  nameInput.readOnly = true;
  contactInput.readOnly = true;
  submitLabel.textContent = messages.sending;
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
      sendStatus.textContent = messages.rateLimited;
    } else {
      const result = await response.json();
      accepted = response.status === 202 && result.accepted === true && result.reference === application.reference;
      if (!accepted) throw new Error("unconfirmed");
      sendStatus.textContent = messages.success(contact);
    }
  } catch {
    sendStatus.textContent = messages.unconfirmed;
  } finally {
    form.removeAttribute("aria-busy");
    nameInput.readOnly = false;
    contactInput.readOnly = false;
    sendStatus.dataset.state = accepted ? "success" : "error";
    submitButton.disabled = accepted;
    submitLabel.textContent = accepted ? messages.sent : idleLabel;
  }
});

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(mailBody.textContent);
    copyStatus.textContent = messages.copied;
  } catch {
    const range = document.createRange();
    range.selectNodeContents(mailBody);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = messages.selected;
  }
});

updateDraft();
copyButton.hidden = false;
form.hidden = false;
