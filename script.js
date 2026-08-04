const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const navigation = document.querySelector("[data-navigation]");
const bookingForm = document.querySelector("[data-booking-form]");
const serviceSelect = document.querySelector("[data-service-select]");
const barberSelect = document.querySelector("[data-barber-select]");
const dateInput = document.querySelector("[data-date]");
const formStatus = document.querySelector("[data-form-status]");
const phoneInput = bookingForm.querySelector('input[name="phone"]');
const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getNextBusinessDay = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);

  if (date.getDay() === 0) {
    date.setDate(date.getDate() + 1);
  }

  return date;
};

const closeMenu = () => {
  navigation.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Abrir menu");
  document.body.classList.remove("menu-open");
};

const openBooking = (field, value) => {
  field.value = value;
  document.querySelector("#agendamento").scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",
    block: "start",
  });

  window.setTimeout(() => field.focus(), reduceMotion ? 0 : 650);
};

dateInput.min = formatLocalDate(getNextBusinessDay());
document.querySelector("[data-year]").textContent = new Date().getFullYear();

window.addEventListener(
  "scroll",
  () => header.classList.toggle("is-scrolled", window.scrollY > 24),
  { passive: true },
);

menuToggle.addEventListener("click", () => {
  const willOpen = menuToggle.getAttribute("aria-expanded") === "false";
  navigation.classList.toggle("is-open", willOpen);
  menuToggle.setAttribute("aria-expanded", String(willOpen));
  menuToggle.setAttribute(
    "aria-label",
    willOpen ? "Fechar menu" : "Abrir menu",
  );
  document.body.classList.toggle("menu-open", willOpen);
});

navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.classList.contains("is-open")) {
    closeMenu();
    menuToggle.focus();
  }
});

document.querySelectorAll("[data-service]").forEach((button) => {
  button.addEventListener("click", () =>
    openBooking(serviceSelect, button.dataset.service),
  );
});

document.querySelectorAll("[data-barber]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    openBooking(barberSelect, link.dataset.barber);
  });
});

phoneInput.addEventListener("input", () => {
  const digits = phoneInput.value.replace(/\D/g, "").slice(0, 11);
  const areaCode = digits.slice(0, 2);
  const firstPart =
    digits.length > 10 ? digits.slice(2, 7) : digits.slice(2, 6);
  const lastPart = digits.length > 10 ? digits.slice(7) : digits.slice(6);

  phoneInput.value = [
    areaCode && `(${areaCode}`,
    areaCode.length === 2 && ") ",
    firstPart,
    lastPart && `-${lastPart}`,
  ]
    .filter(Boolean)
    .join("");
});

dateInput.addEventListener("input", () => {
  const selectedDate = new Date(`${dateInput.value}T12:00:00`);
  const isSunday = selectedDate.getDay() === 0;

  dateInput.setCustomValidity(
    isSunday ? "A barbearia não abre aos domingos." : "",
  );
});

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!bookingForm.reportValidity()) {
    return;
  }

  const data = new FormData(bookingForm);
  const selectedDate = new Date(`${data.get("date")}T12:00:00`);
  const readableDate = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  }).format(selectedDate);
  const barber = data.get("barber") || "sem preferência de profissional";
  const message = [
    "Olá! Quero solicitar um agendamento na Santo Ofício.",
    `Nome: ${data.get("name")}`,
    `Serviço: ${data.get("service")}`,
    `Profissional: ${barber}`,
    `Data: ${readableDate}`,
    `Meu WhatsApp: ${data.get("phone")}`,
  ].join("\n");

  formStatus.textContent =
    "Pedido preparado. Abrindo o WhatsApp para confirmar...";
  window.open(
    `https://wa.me/5541999992016?text=${encodeURIComponent(message)}`,
    "_blank",
    "noopener",
  );
});
