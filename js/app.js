// Arreglo de datos con las rutas a tu carpeta local /img
const data = [
  {
    title: "Profesor X",
    link: "./img/Charles_Xavier.webp",
    description:
      "Charles Xavier: Telepatía de nivel Alfa y creador del dispositivo Cerebro.",
  },
  {
    title: "Magneto",
    link: "./img/magneto.jpg",
    description:
      "Erik Lehnsherr: Control absoluto de los campos magnéticos y metales.",
  },
  {
    title: "Jean Grey",
    link: "./img/jean.webp",
    description:
      "Jean Grey: Telequinesis avanzada y huésped de la Fuerza Fénix.",
  },
  {
    title: "Cíclope",
    link: "./img/ciclope.jpg",
    description:
      "Scott Summers: Ráfagas ópticas de energía concusiva incontrolable sin visor.",
  },
  {
    title: "Wolverine",
    link: "./img/wolverine.jpg",
    description:
      "Logan: Factor de curación acelerado, sentidos aguzados y garras de adamantium.",
  },
  {
    title: "Wanda Maximoff",
    link: "./img/wanda.jpg",
    description:
      "Bruja Escarlata: Alteración de probabilidades y magia del caos.",
  },
  {
    title: "Emma Frost",
    link: "./img/emma.webp",
    description:
      "Reina Blanca: Telepatía ejecutiva y transformación orgánica en diamante.",
  },
  {
    title: "Ángel",
    link: "./img/angel.jpg",
    description:
      "Warren Worthington III: Fisiología de vuelo adaptada con alas emplumadas.",
  },
  {
    title: "Bestia",
    link: "./img/bestia.jpg",
    description:
      "Hank McCoy: Fuerza y agilidad sobrehumana combinadas con un intelecto genio.",
  },
];

// Selectores del DOM
const popupUser = document.querySelector("#popup-user");
const popupCard = document.querySelector("#popup-card");
const popupStory = document.querySelector("#story-popup");

const popupCloseUser = popupUser
  ? popupUser.querySelector(".popup__close")
  : null;
const popupCloseCard = popupCard
  ? popupCard.querySelector(".popup__close")
  : null;

const cardTemplate = document.querySelector("#card-template");
const container =
  document.querySelector("#cards-target-grid") ||
  document.querySelector(".grid-container");

const formUserEdit = document.querySelector("#form-user-edit");
const formCardAdd = document.querySelector("#form-card-add");

const seccionFeed = document.querySelector("#view-feed-section");
const seccionDetalle = document.querySelector("#view-post-section");
const btnReturn = document.querySelector("#btn-return");

// Almacenamiento dinámico local
let comentariosStorage = {};
let likesStorage = {};
let dislikesStorage = {};
let postActual = null;

// Renderizado de tarjetas principales
function renderCards() {
  if (!container) return;
  container.innerHTML = "";
  data.forEach((item, index) => {
    let cardElement;

    if (cardTemplate) {
      const cardClone = cardTemplate.content.cloneNode(true);
      cardElement = cardClone.querySelector(".grid-card");
      const cardImg = cardClone.querySelector(".grid-card__image");
      if (cardImg) {
        cardImg.src = item.link;
        cardImg.alt = item.title;
      }
    } else {
      cardElement = document.createElement("article");
      cardElement.className = "grid-card";
      cardElement.innerHTML = `
                <div class="grid-card__wrapper">
                    <img src="${item.link}" alt="${item.title}" class="grid-card__image">
                    <div class="grid-card__overlay">
                        <span class="grid-card__overlay-text">${item.title}</span>
                    </div>
                </div>
            `;
    }

    // Botón Eliminar FUNCIONAL
    const btnDelete = document.createElement("button");
    btnDelete.className = "card-action-btn card-action-btn--delete";
    btnDelete.innerHTML = "✖";
    btnDelete.title = "Eliminar carta";
    btnDelete.addEventListener("click", (e) => {
      e.stopPropagation(); // Evita que se abra el detalle

      // Guardar referencia al índice actual
      const currentIndex = index;

      // Eliminar del arreglo data
      data.splice(currentIndex, 1);

      // Limpiar almacenamiento relacionado con este índice
      delete comentariosStorage[currentIndex];
      delete likesStorage[currentIndex];
      delete dislikesStorage[currentIndex];

      // Si el post que se está viendo es el que se eliminó o uno posterior
      if (postActual !== null) {
        if (postActual === currentIndex) {
          // El post actual fue eliminado, volver al feed
          returnToFeed();
          postActual = null;
        } else if (postActual > currentIndex) {
          // Ajustar el índice si se eliminó uno anterior
          postActual = postActual - 1;
        }
      }

      // Re-renderizar
      renderCards();
    });
    cardElement.appendChild(btnDelete);

    // Evento al hacer clic en la tarjeta
    cardElement.addEventListener("click", () => showPostDetail(item, index));

    container.appendChild(cardElement);
  });
}

// Abrir detalle del post
function showPostDetail(item, index) {
  postActual = index;
  const detailImg =
    document.querySelector("#detail-post-img") ||
    document.querySelector(".instagram-post__main-img");
  if (detailImg) detailImg.src = item.link;

  const titleEl =
    document.querySelector("#detail-post-title") ||
    document.querySelector(".instagram-post__username");
  if (titleEl) titleEl.textContent = item.title;

  const descEl = document.querySelector("#detail-post-desc");
  if (descEl) descEl.textContent = item.description;

  updateReactionState(index);
  renderComments(index);

  if (seccionFeed) seccionFeed.classList.add("view-wrapper--hidden");
  if (seccionDetalle) seccionDetalle.classList.remove("view-wrapper--hidden");
  if (btnReturn) btnReturn.style.display = "block";
}

// Actualizar estado de Like y Dislike
function updateReactionState(index) {
  const heartIcon = document.querySelector("#heart-svg");
  const dislikeIcon = document.querySelector("#dislike-svg");

  if (heartIcon) {
    if (likesStorage[index]) {
      heartIcon.classList.add("interaction-btn__icon--liked");
    } else {
      heartIcon.classList.remove("interaction-btn__icon--liked");
    }
  }

  if (dislikeIcon) {
    if (dislikesStorage[index]) {
      dislikeIcon.classList.add("interaction-btn__icon--disliked");
    } else {
      dislikeIcon.classList.remove("interaction-btn__icon--disliked");
    }
  }
}

// Control de Comentarios
function renderComments(index) {
  const box =
    document.querySelector("#comments-box") ||
    document.querySelector(".comments-list");
  if (!box) return;

  box.innerHTML = "";
  const list = comentariosStorage[index] || [
    "Expediente verificado por el Consejo",
    "Nivel de amenaza estable",
  ];

  list.forEach((text) => {
    const div = document.createElement("div");
    div.className = "comment-item";
    div.innerHTML = `<span class="comment-item__user">agente_x</span><span>${text}</span>`;
    box.appendChild(div);
  });
}

const commentForm =
  document.querySelector("#comment-submit-form") ||
  document.querySelector(".comments-form");
if (commentForm) {
  commentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const input =
      document.querySelector("#comment-input") ||
      document.querySelector(".comments-form__input");
    if (!input) return;

    const val = input.value.trim();
    if (!val) return;

    if (!comentariosStorage[postActual])
      comentariosStorage[postActual] = [
        "Expediente verificado por el Consejo",
        "Nivel de amenaza estable",
      ];
    comentariosStorage[postActual].push(val);
    input.value = "";
    renderComments(postActual);
  });
}

// Control de Me Gusta
const btnHeart = document.querySelector("#action-heart-btn");
if (btnHeart) {
  btnHeart.addEventListener("click", () => {
    if (postActual === null) return;
    likesStorage[postActual] = !likesStorage[postActual];
    if (likesStorage[postActual]) dislikesStorage[postActual] = false;
    updateReactionState(postActual);
  });
}

// Control de No Me Gusta (Dislike)
const btnDislike = document.querySelector("#action-dislike-btn");
if (btnDislike) {
  btnDislike.addEventListener("click", () => {
    if (postActual === null) return;
    dislikesStorage[postActual] = !dislikesStorage[postActual];
    if (dislikesStorage[postActual]) likesStorage[postActual] = false;
    updateReactionState(postActual);
  });
}

// Botón Cambiar Usuario
const btnSwitchUser = document.querySelector("#btn-switch-user");
if (btnSwitchUser) {
  btnSwitchUser.addEventListener("click", () => {
    const nuevoUsuario = prompt("Ingresa el nuevo nombre de usuario:");
    if (nuevoUsuario && nuevoUsuario.trim() !== "") {
      const userTitle =
        document.querySelector("#user-profile-bio-title") ||
        document.querySelector(".profile-header__username");
      if (userTitle) userTitle.textContent = nuevoUsuario.trim();
    }
  });
}

// Funciones para Ventanas Emergentes (Popups)
function openPopup(popupElement) {
  if (popupElement) popupElement.classList.add("popup--active");
}

function closePopup(popupElement) {
  if (popupElement) popupElement.classList.remove("popup--active");
}

const btnEditUser = document.querySelector("#open-edit-user-btn");
if (btnEditUser)
  btnEditUser.addEventListener("click", () => openPopup(popupUser));

const btnAddCard = document.querySelector("#open-add-card-btn");
if (btnAddCard)
  btnAddCard.addEventListener("click", () => openPopup(popupCard));

if (popupCloseUser)
  popupCloseUser.addEventListener("click", () => closePopup(popupUser));
if (popupCloseCard)
  popupCloseCard.addEventListener("click", () => closePopup(popupCard));

const btnCloseStory = document.querySelector("#close-story-popup");
if (btnCloseStory)
  btnCloseStory.addEventListener("click", () => closePopup(popupStory));

// Guardar información de Editar Usuario
if (formUserEdit) {
  formUserEdit.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = document.querySelector("#form_user_name_input");
    const descInput = document.querySelector("#description");

    const nameVal = nameInput ? nameInput.value : "";
    const descVal = descInput ? descInput.value : "";

    if (nameVal) {
      const el =
        document.querySelector("#user-profile-bio-title") ||
        document.querySelector(".profile-header__username");
      if (el) el.textContent = nameVal;
    }
    if (descVal) {
      const el =
        document.querySelector("#user-profile-description") ||
        document.querySelector(".profile-header__bio");
      if (el) el.textContent = descVal;
    }

    closePopup(popupUser);
  });
}

// Guardar Nueva Tarjeta
if (formCardAdd) {
  formCardAdd.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.querySelector("#card-title-input").value;
    const link = document.querySelector("#card-link-input").value;
    const description = document.querySelector("#card-desc-input").value;

    data.unshift({ title, link, description });
    renderCards();

    formCardAdd.reset();
    closePopup(popupCard);
  });
}

// Navegación (Regresar al Feed)
function returnToFeed() {
  if (seccionDetalle) seccionDetalle.classList.add("view-wrapper--hidden");
  if (seccionFeed) seccionFeed.classList.remove("view-wrapper--hidden");
  if (btnReturn) btnReturn.style.display = "none";
}

if (btnReturn) btnReturn.addEventListener("click", returnToFeed);

const logoHome =
  document.querySelector("#nav-logo-home") ||
  document.querySelector(".header__logo-wrapper");
if (logoHome) logoHome.addEventListener("click", returnToFeed);

// Historias Destacadas
const storyItems = document.querySelectorAll(".story-item");
storyItems.forEach((item) => {
  item.addEventListener("click", () => {
    const title = item.getAttribute("data-story-title") || "Misión";
    const text = item.getAttribute("data-story-text") || "Sin información";
    const popupTitle = document.querySelector("#popup-story-title");
    const popupText = document.querySelector("#popup-story-text");
    if (popupTitle) popupTitle.textContent = title;
    if (popupText) popupText.textContent = text;
    openPopup(popupStory);
  });
});

// Evento de inicio
document.addEventListener("DOMContentLoaded", renderCards);
