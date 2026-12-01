var contacts = JSON.parse(localStorage.getItem("contacts")) || [];
var editId = null;

var contactModal = new bootstrap.Modal(document.getElementById("contactModal"));

var addContactBtn = document.getElementById("addContactBtn");
var saveBtn = document.getElementById("saveBtn");
var searchInput = document.getElementById("searchInput");
var modalTitle = document.getElementById("modalTitle");

var fullNameInput = document.getElementById("fullName");
var phoneInput = document.getElementById("phoneNumber");
var emailInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var favoriteInput = document.getElementById("isFavorite");
var emergencyInput = document.getElementById("isEmergency");

var nameError = document.getElementById("nameError");
var phoneError = document.getElementById("phoneError");
var emailError = document.getElementById("emailError");

var nameRegex = /^[A-Za-z\u0621-\u064A ]{2,50}$/;
var phoneRegex = /^(\+20|0020|0)?1[0125][0-9]{8}$/;
var emailRegex = /^$|^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

function validateInput(input, regex, errorBox) {
  var isValid = regex.test(input.value.trim());
  if (isValid) {
    input.classList.remove("input-error");
    errorBox.style.display = "none";
  } else {
    input.classList.add("input-error");
    errorBox.style.display = "block";
  }
  return isValid;
}

function clearErrors() {
  var inputs = [fullNameInput, phoneInput, emailInput];
  var errors = [nameError, phoneError, emailError];
  for (var i = 0; i < inputs.length; i++) {
    inputs[i].classList.remove("input-error");
    errors[i].style.display = "none";
  }
}

function clearInputs() {
  fullNameInput.value = "";
  phoneInput.value = "";
  emailInput.value = "";
  addressInput.value = "";
  groupInput.value = "";
  notesInput.value = "";
  favoriteInput.checked = false;
  emergencyInput.checked = false;
}

function saveToStorage() {
  localStorage.setItem("contacts", JSON.stringify(contacts));
}

function openAddModal() {
  editId = null;
  clearInputs();
  clearErrors();
  modalTitle.innerHTML = "Add New Contact";
  contactModal.show();
}

function openEditModal(id) {
  var index = contacts.findIndex(function (item) {
    return item.id === id;
  });
  var contact = contacts[index];
  editId = id;
  clearErrors();
  fullNameInput.value = contact.name;
  phoneInput.value = contact.phone;
  emailInput.value = contact.email;
  addressInput.value = contact.address;
  groupInput.value = contact.group;
  notesInput.value = contact.notes;
  favoriteInput.checked = contact.favorite;
  emergencyInput.checked = contact.emergency;
  modalTitle.innerHTML = "Edit Contact";
  contactModal.show();
}

function saveContact() {
  var nameValid = validateInput(fullNameInput, nameRegex, nameError);
  var phoneValid = validateInput(phoneInput, phoneRegex, phoneError);
  var emailValid = validateInput(emailInput, emailRegex, emailError);

  if (!nameValid || !phoneValid || !emailValid) {
    return;
  }

  var contact = {
    id: Date.now(),
    name: fullNameInput.value.trim(),
    phone: phoneInput.value.trim(),
    email: emailInput.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value,
    notes: notesInput.value.trim(),
    favorite: favoriteInput.checked,
    emergency: emergencyInput.checked,
  };

  var title = "";
  var text = "";

  if (editId === null) {
    contacts.push(contact);
    title = "Added!";
    text = "Contact has been added successfully.";
  } else {
    var index = contacts.findIndex(function (item) {
      return item.id === editId;
    });
    contact.id = editId;
    contacts[index] = contact;
    title = "Updated!";
    text = "Contact has been updated successfully.";
  }

  saveToStorage();
  displayContacts();
  contactModal.hide();

  Swal.fire({
    icon: "success",
    title: title,
    text: text,
    confirmButtonColor: "#7c3aed",
  });
}

function deleteContact(id) {
  Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#e11d48",
    cancelButtonColor: "#64748b",
    confirmButtonText: "Yes, delete it!",
  }).then(function (result) {
    if (result.isConfirmed) {
      contacts = contacts.filter(function (item) {
        return item.id !== id;
      });
      saveToStorage();
      displayContacts();
    }
  });
}

function toggleFavorite(id) {
  var index = contacts.findIndex(function (item) {
    return item.id === id;
  });
  contacts[index].favorite = !contacts[index].favorite;
  saveToStorage();
  displayContacts();
}

function toggleEmergency(id) {
  var index = contacts.findIndex(function (item) {
    return item.id === id;
  });
  contacts[index].emergency = !contacts[index].emergency;
  saveToStorage();
  displayContacts();
}

function getFirstLetter(name) {
  return name.charAt(0).toUpperCase();
}

function escapeText(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function highlightText(text, term) {
  if (term === "") {
    return escapeText(text);
  }
  var result = "";
  var start = 0;
  var lowerText = text.toLowerCase();
  var index = lowerText.indexOf(term, start);
  while (index !== -1) {
    result += escapeText(text.slice(start, index));
    result += `<mark>${escapeText(text.slice(index, index + term.length))}</mark>`;
    start = index + term.length;
    index = lowerText.indexOf(term, start);
  }
  result += escapeText(text.slice(start));
  return result;
}

function displayContacts() {
  var term = searchInput.value.trim().toLowerCase();

  var filtered = contacts.filter(function (item) {
    return (
      item.name.toLowerCase().includes(term) ||
      item.phone.toLowerCase().includes(term) ||
      item.email.toLowerCase().includes(term)
    );
  });

  var box = "";

  for (var i = 0; i < filtered.length; i++) {
    var item = filtered[i];

    var favBadge = item.favorite ? `<span class="badge-fav"><i class="fa-solid fa-star"></i></span>` : "";

    var emgBadge = item.emergency ? `<span class="badge-emg"><i class="fa-solid fa-heart-pulse"></i></span>` : "";

    var emailRow = item.email
      ? `<div class="info-row small">
          <div class="info-icon mail"><i class="fa-solid fa-envelope"></i></div>
          <span>${highlightText(item.email, term)}</span>
        </div>`
      : "";

    var addressRow = item.address
      ? `<div class="info-row small">
          <div class="info-icon place"><i class="fa-solid fa-location-dot"></i></div>
          <span>${escapeText(item.address)}</span>
        </div>`
      : "";

    var groupTag = item.group ? `<span class="tag group">${item.group}</span>` : "";

    var emgTag = item.emergency
      ? `<span class="tag emergency"><i class="fa-solid fa-heart-pulse"></i> Emergency</span>`
      : "";

    var mailBtn = item.email
      ? `<a href="mailto:${item.email}" class="action-btn mail"><i class="fa-solid fa-envelope"></i></a>`
      : "";

    var favIcon = item.favorite ? "fa-solid" : "fa-regular";
    var favActive = item.favorite ? "active" : "";
    var emgIcon = item.emergency ? "fa-solid fa-heart-pulse" : "fa-regular fa-heart";
    var emgActive = item.emergency ? "active" : "";

    box += `
      <div class="col-12 col-md-6">
        <div class="contact-card">
          <div class="contact-top">
            <div class="contact-head">
              <div class="avatar-box">
                ${getFirstLetter(item.name)}
                ${favBadge}
                ${emgBadge}
              </div>
              <div>
                <h4 class="contact-name">${highlightText(item.name, term)}</h4>
                <div class="info-row mb-0">
                  <div class="info-icon phone"><i class="fa-solid fa-phone"></i></div>
                  <span>${highlightText(item.phone, term)}</span>
                </div>
              </div>
            </div>
            ${emailRow}
            ${addressRow}
            <div class="tags">
              ${groupTag}
              ${emgTag}
            </div>
          </div>
          <div class="contact-actions">
            <a href="tel:${item.phone}" class="action-btn call"><i class="fa-solid fa-phone"></i></a>
            ${mailBtn}
            <button class="action-btn star spacer ${favActive}" onclick="toggleFavorite(${item.id})">
              <i class="${favIcon} fa-star"></i>
            </button>
            <button class="action-btn heart ${emgActive}" onclick="toggleEmergency(${item.id})">
              <i class="${emgIcon}"></i>
            </button>
            <button class="action-btn edit" onclick="openEditModal(${item.id})">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button class="action-btn delete" onclick="deleteContact(${item.id})">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  if (filtered.length === 0) {
    box = `
      <div class="col-12">
        <div class="empty-state">
          <div class="empty-icon"><i class="fa-solid fa-address-book"></i></div>
          <h4>No contacts found</h4>
          <p>Click "Add Contact" to get started</p>
        </div>
      </div>
    `;
  }

  document.getElementById("contactsList").innerHTML = box;
  displaySideLists();
  updateCounters();
}

function displaySideLists() {
  var favorites = contacts.filter(function (item) {
    return item.favorite;
  });

  var emergencies = contacts.filter(function (item) {
    return item.emergency;
  });

  var favBox = "";
  for (var i = 0; i < favorites.length; i++) {
    favBox += `
      <div class="mini-contact">
        <div class="mini-avatar">${getFirstLetter(favorites[i].name)}</div>
        <div class="mini-info">
          <h5>${favorites[i].name}</h5>
          <p>${favorites[i].phone}</p>
        </div>
        <a href="tel:${favorites[i].phone}" class="mini-call green"><i class="fa-solid fa-phone"></i></a>
      </div>
    `;
  }

  var emgBox = "";
  for (var j = 0; j < emergencies.length; j++) {
    emgBox += `
      <div class="mini-contact">
        <div class="mini-avatar">${getFirstLetter(emergencies[j].name)}</div>
        <div class="mini-info">
          <h5>${emergencies[j].name}</h5>
          <p>${emergencies[j].phone}</p>
        </div>
        <a href="tel:${emergencies[j].phone}" class="mini-call pink"><i class="fa-solid fa-phone"></i></a>
      </div>
    `;
  }

  if (favorites.length === 0) {
    favBox = `<p class="side-empty">No favorites yet</p>`;
  }

  if (emergencies.length === 0) {
    emgBox = `<p class="side-empty">No emergency contacts</p>`;
  }

  document.getElementById("favList").innerHTML = favBox;
  document.getElementById("emgList").innerHTML = emgBox;
}

function updateCounters() {
  var favCount = contacts.filter(function (item) {
    return item.favorite;
  }).length;

  var emgCount = contacts.filter(function (item) {
    return item.emergency;
  }).length;

  document.getElementById("totalCount").innerHTML = contacts.length;
  document.getElementById("contactsCount").innerHTML = contacts.length;
  document.getElementById("favCount").innerHTML = favCount;
  document.getElementById("emgCount").innerHTML = emgCount;
}

addContactBtn.addEventListener("click", openAddModal);
saveBtn.addEventListener("click", saveContact);
searchInput.addEventListener("input", displayContacts);

fullNameInput.addEventListener("input", function () {
  validateInput(fullNameInput, nameRegex, nameError);
});

phoneInput.addEventListener("input", function () {
  validateInput(phoneInput, phoneRegex, phoneError);
});

emailInput.addEventListener("input", function () {
  validateInput(emailInput, emailRegex, emailError);
});

displayContacts();
