/* ==========================================
   CARTSHARE APPLICATION
   Complete JavaScript
========================================== */

/* ==========================================
   GLOBAL VARIABLES
========================================== */

let currentUser = "";
let currentRoom = "";

let cart = [];
let activities = [];
let members = [];

/* ==========================================
   STORAGE KEY
========================================== */

function getRoomStorageKey(roomCode) {
  return "cartshare_" + roomCode;
}

/* ==========================================
   CREATE ROOM
========================================== */

function createRoom() {
  const userNameElement = document.getElementById("userName");

  const userName = userNameElement.value.trim();

  // Check user name
  if (userName === "") {
    showWelcomeMessage("Please enter your name first.", "error");

    return;
  }

  // Set current user
  currentUser = userName;

  // Generate room code
  currentRoom = generateRoomCode();

  // Initialize room
  cart = [];

  activities = [];

  members = [currentUser];

  // Create first activity
  activities.push({
    message: `${currentUser} created the room`,

    time: new Date().toLocaleTimeString(),
  });

  // Create room data
  const roomData = {
    roomCode: currentRoom,

    cart: cart,

    activities: activities,

    members: members,
  };

  // Save room to localStorage
  const storageKey = getRoomStorageKey(currentRoom);

  localStorage.setItem(
    storageKey,

    JSON.stringify(roomData),
  );

  // Check whether room was saved
  const savedRoom = localStorage.getItem(storageKey);

  if (!savedRoom) {
    showWelcomeMessage(
      "Unable to create room. Please try again.",

      "error",
    );

    return;
  }

  console.log("Room created successfully:");

  console.log("Room Code:", currentRoom);

  console.log("Storage Key:", storageKey);

  // Open application
  openApplication();
}

/* ==========================================
   JOIN ROOM
========================================== */

function joinRoom() {
  const userNameElement = document.getElementById("userName");

  const roomCodeElement = document.getElementById("roomCode");

  const userName = userNameElement.value.trim();

  const roomCode = roomCodeElement.value.trim().toUpperCase();

  // Check user name
  if (userName === "") {
    showWelcomeMessage(
      "Please enter your name.",

      "error",
    );

    return;
  }

  // Check room code
  if (roomCode === "") {
    showWelcomeMessage(
      "Please enter a room code.",

      "error",
    );

    return;
  }

  // Check room code length
  if (roomCode.length !== 6) {
    showWelcomeMessage(
      "Room code must contain 6 characters.",

      "error",
    );

    return;
  }

  // Create storage key
  const storageKey = getRoomStorageKey(roomCode);

  console.log("Trying to join room:");

  console.log("Room Code:", roomCode);

  console.log("Storage Key:", storageKey);

  // Get room from localStorage
  const savedData = localStorage.getItem(storageKey);

  // Room does not exist
  if (!savedData) {
    console.log("Room not found.");

    console.log("Available localStorage keys:");

    for (let i = 0; i < localStorage.length; i++) {
      console.log(localStorage.key(i));
    }

    showWelcomeMessage(
      "Room not found. Please check the room code.",

      "error",
    );

    return;
  }

  // Parse room data
  let roomData;

  try {
    roomData = JSON.parse(savedData);
  } catch (error) {
    console.error("Error parsing room data:", error);

    showWelcomeMessage(
      "This room contains invalid data.",

      "error",
    );

    return;
  }

  // Set current user
  currentUser = userName;

  // Set current room
  currentRoom = roomCode;

  // Load cart
  cart = Array.isArray(roomData.cart) ? roomData.cart : [];

  // Load activities
  activities = Array.isArray(roomData.activities) ? roomData.activities : [];

  // Load members
  members = Array.isArray(roomData.members) ? roomData.members : [];

  // Add current user
  if (!members.includes(currentUser)) {
    members.push(currentUser);
  }

  // Add join activity
  activities.unshift({
    message: `${currentUser} joined the room`,

    time: new Date().toLocaleTimeString(),
  });

  // Keep latest 30 activities
  if (activities.length > 30) {
    activities = activities.slice(0, 30);
  }

  // Save updated room
  saveRoomData();

  console.log("Successfully joined room:", currentRoom);

  // Open application
  openApplication();
}

/* ==========================================
   GENERATE ROOM CODE
========================================== */

function generateRoomCode() {
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  let code = "";

  for (let i = 0; i < 6; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);

    code += characters[randomIndex];
  }

  // Check whether code already exists
  const existingRoom = localStorage.getItem(getRoomStorageKey(code));

  // If already exists, generate again
  if (existingRoom) {
    return generateRoomCode();
  }

  return code;
}

/* ==========================================
   OPEN APPLICATION
========================================== */

function openApplication() {
  const welcomeScreen = document.getElementById("welcomeScreen");

  const appScreen = document.getElementById("appScreen");

  // Hide welcome screen
  welcomeScreen.classList.add("d-none");

  // Show application
  appScreen.classList.remove("d-none");

  // Display user name
  const displayUserName = document.getElementById("displayUserName");

  if (displayUserName) {
    displayUserName.textContent = currentUser;
  }

  // Display room code
  const displayRoomCode = document.getElementById("displayRoomCode");

  if (displayRoomCode) {
    displayRoomCode.textContent = currentRoom;
  }

  // Render application
  renderCart();

  renderMembers();

  renderActivities();
}

/* ==========================================
   ADD ITEM
========================================== */

function addItem() {
  const itemName = document.getElementById("itemName").value.trim();

  const quantity = parseInt(document.getElementById("itemQuantity").value);

  const price = parseFloat(document.getElementById("itemPrice").value);

  // Validate item name
  if (itemName === "") {
    showItemMessage(
      "Please enter an item name.",

      "error",
    );

    return;
  }

  // Validate quantity
  if (isNaN(quantity) || quantity < 1) {
    showItemMessage(
      "Please enter a valid quantity.",

      "error",
    );

    return;
  }

  // Validate price
  if (isNaN(price) || price < 0) {
    showItemMessage(
      "Please enter a valid price.",

      "error",
    );

    return;
  }

  // Find existing item
  const existingItem = cart.find(
    (item) => item.name.toLowerCase() === itemName.toLowerCase(),
  );

  // Update existing item
  if (existingItem) {
    existingItem.quantity += quantity;
  }

  // Add new item
  else {
    cart.push({
      id: Date.now(),

      name: itemName,

      quantity: quantity,

      price: price,

      addedBy: currentUser,
    });
  }

  // Add activity
  addActivity(`${currentUser} added ${quantity} ${itemName}`);

  // Save room
  saveRoomData();

  // Update display
  renderCart();

  // Clear form
  clearItemForm();

  // Show success
  showItemMessage(
    "Item added successfully!",

    "success",
  );
}

/* ==========================================
   RENDER CART
========================================== */

function renderCart() {
  const cartContainer = document.getElementById("cartItems");

  const cartCount = document.getElementById("cartItemCount");

  const totalItemsElement = document.getElementById("totalItems");

  const totalAmountElement = document.getElementById("totalAmount");

  if (!cartContainer) {
    return;
  }

  // Empty cart
  if (cart.length === 0) {
    cartContainer.innerHTML = `

            <div class="empty-cart">

                <i class="bi bi-cart-x"></i>

                <h5>Your cart is empty</h5>

                <p>
                    Add your first item to start shopping.
                </p>

            </div>

        `;

    if (cartCount) {
      cartCount.textContent = "0";
    }

    if (totalItemsElement) {
      totalItemsElement.textContent = "0";
    }

    if (totalAmountElement) {
      totalAmountElement.textContent = "0.00";
    }

    return;
  }

  let totalItems = 0;

  let totalAmount = 0;

  cartContainer.innerHTML = "";

  cart.forEach((item) => {
    const itemTotal = item.quantity * item.price;

    totalItems += item.quantity;

    totalAmount += itemTotal;

    const itemElement = document.createElement("div");

    itemElement.className = "cart-item";

    itemElement.innerHTML = `

                <div class="cart-item-info">

                    <div class="cart-item-name">

                        ${escapeHTML(item.name)}

                    </div>

                    <div class="cart-item-added">

                        Added by
                        ${escapeHTML(item.addedBy)}

                    </div>

                </div>


                <div class="quantity-controls">

                    <button
                        onclick="changeQuantity(${item.id}, -1)"
                    >
                        -
                    </button>


                    <strong>

                        ${item.quantity}

                    </strong>


                    <button
                        onclick="changeQuantity(${item.id}, 1)"
                    >
                        +
                    </button>

                </div>


                <div class="cart-item-price">

                    ₹${itemTotal.toFixed(2)}

                </div>


                <button

                    class="delete-item"

                    onclick="removeItem(${item.id})"

                >

                    <i class="bi bi-trash"></i>

                </button>

            `;

    cartContainer.appendChild(itemElement);
  });

  if (cartCount) {
    cartCount.textContent = cart.length;
  }

  if (totalItemsElement) {
    totalItemsElement.textContent = totalItems;
  }

  if (totalAmountElement) {
    totalAmountElement.textContent = totalAmount.toFixed(2);
  }
}

/* ==========================================
   CHANGE QUANTITY
========================================== */

function changeQuantity(itemId, change) {
  const item = cart.find((item) => item.id === itemId);

  if (!item) {
    return;
  }

  item.quantity += change;

  if (item.quantity <= 0) {
    removeItem(itemId);

    return;
  }

  addActivity(`${currentUser} changed ${item.name} quantity`);

  saveRoomData();

  renderCart();
}

/* ==========================================
   REMOVE ITEM
========================================== */

function removeItem(itemId) {
  const item = cart.find((item) => item.id === itemId);

  if (!item) {
    return;
  }

  cart = cart.filter((item) => item.id !== itemId);

  addActivity(`${currentUser} removed ${item.name}`);

  saveRoomData();

  renderCart();
}

/* ==========================================
   CLEAR CART
========================================== */

function clearCart() {
  if (cart.length === 0) {
    return;
  }

  const confirmation = confirm("Are you sure you want to clear the cart?");

  if (!confirmation) {
    return;
  }

  cart = [];

  addActivity(`${currentUser} cleared the cart`);

  saveRoomData();

  renderCart();
}

/* ==========================================
   ADD ACTIVITY
========================================== */

function addActivity(message) {
  activities.unshift({
    message: message,

    time: new Date().toLocaleTimeString(),
  });

  // Keep only latest 30
  if (activities.length > 30) {
    activities = activities.slice(0, 30);
  }

  // Save room
  saveRoomData();

  // Update activity log
  renderActivities();
}

/* ==========================================
   RENDER ACTIVITIES
========================================== */

function renderActivities() {
  const activityContainer = document.getElementById("activityLog");

  if (!activityContainer) {
    return;
  }

  if (activities.length === 0) {
    activityContainer.innerHTML = `

            <div class="empty-activity">

                No activity yet.

            </div>

        `;

    return;
  }

  activityContainer.innerHTML = "";

  activities.forEach((activity) => {
    const activityElement = document.createElement("div");

    activityElement.className = "activity-item";

    activityElement.innerHTML = `

                <div class="activity-icon">

                    <i class="bi bi-cart-check"></i>

                </div>


                <div>

                    <div class="activity-text">

                        ${escapeHTML(activity.message)}

                    </div>


                    <div class="activity-time">

                        ${activity.time}

                    </div>

                </div>

            `;

    activityContainer.appendChild(activityElement);
  });
}

/* ==========================================
   MEMBERS
========================================== */

function renderMembers() {
  const membersContainer = document.getElementById("membersList");

  if (!membersContainer) {
    return;
  }

  membersContainer.innerHTML = "";

  members.forEach((member) => {
    const memberElement = document.createElement("div");

    memberElement.className = "member";

    const firstLetter = member.charAt(0).toUpperCase();

    memberElement.innerHTML = `

                <div class="member-avatar">

                    ${escapeHTML(firstLetter)}

                </div>


                <div class="member-name">

                    ${escapeHTML(member)}

                </div>

            `;

    membersContainer.appendChild(memberElement);
  });
}

/* ==========================================
   SAVE ROOM DATA
========================================== */

function saveRoomData() {
  // Do not save if no room
  if (!currentRoom) {
    return;
  }

  const roomData = {
    roomCode: currentRoom,

    cart: cart,

    activities: activities,

    members: members,
  };

  const storageKey = getRoomStorageKey(currentRoom);

  localStorage.setItem(
    storageKey,

    JSON.stringify(roomData),
  );

  console.log(
    "Room data saved:",

    storageKey,
  );
}

/* ==========================================
   MULTI-TAB SYNCHRONIZATION
========================================== */

window.addEventListener(
  "storage",

  function (event) {
    // Ignore unrelated storage changes
    if (event.key !== getRoomStorageKey(currentRoom)) {
      return;
    }

    // Ignore deleted data
    if (!event.newValue) {
      return;
    }

    try {
      const roomData = JSON.parse(event.newValue);

      // Update local data
      cart = roomData.cart || [];

      activities = roomData.activities || [];

      members = roomData.members || [];

      // Update UI
      renderCart();

      renderActivities();

      renderMembers();

      console.log(
        "Room synchronized:",

        currentRoom,
      );
    } catch (error) {
      console.error(
        "Synchronization error:",

        error,
      );
    }
  },
);

/* ==========================================
   PRINT RECEIPT
========================================== */

function printReceipt() {
  if (cart.length === 0) {
    alert("Your cart is empty.");

    return;
  }

  const receiptItems = document.getElementById("receiptItems");

  const receiptTotal = document.getElementById("receiptTotal");

  const receiptRoomCode = document.getElementById("receiptRoomCode");

  const receiptDate = document.getElementById("receiptDate");

  if (!receiptItems) {
    return;
  }

  receiptItems.innerHTML = "";

  let total = 0;

  cart.forEach((item) => {
    const itemTotal = item.quantity * item.price;

    total += itemTotal;

    const row = document.createElement("tr");

    row.innerHTML = `

                <td>

                    ${escapeHTML(item.name)}

                </td>


                <td>

                    ${item.quantity}

                </td>


                <td>

                    ₹${item.price.toFixed(2)}

                </td>


                <td>

                    ₹${itemTotal.toFixed(2)}

                </td>

            `;

    receiptItems.appendChild(row);
  });

  if (receiptTotal) {
    receiptTotal.textContent = total.toFixed(2);
  }

  if (receiptRoomCode) {
    receiptRoomCode.textContent = currentRoom;
  }

  if (receiptDate) {
    receiptDate.textContent = new Date().toLocaleString();
  }

  window.print();
}

/* ==========================================
   LEAVE ROOM
========================================== */

function leaveRoom() {
  const confirmation = confirm("Are you sure you want to leave this room?");

  if (!confirmation) {
    return;
  }

  // Add activity before leaving
  if (currentRoom && currentUser) {
    addActivity(`${currentUser} left the room`);
  }

  // Reset variables
  currentUser = "";

  currentRoom = "";

  cart = [];

  activities = [];

  members = [];

  // Hide application
  document.getElementById("appScreen").classList.add("d-none");

  // Show welcome screen
  document.getElementById("welcomeScreen").classList.remove("d-none");

  // Clear inputs
  document.getElementById("userName").value = "";

  document.getElementById("roomCode").value = "";
}

/* ==========================================
   CLEAR ITEM FORM
========================================== */

function clearItemForm() {
  document.getElementById("itemName").value = "";

  document.getElementById("itemQuantity").value = "1";

  document.getElementById("itemPrice").value = "";
}

/* ==========================================
   SHOW WELCOME MESSAGE
========================================== */

function showWelcomeMessage(message, type) {
  const element = document.getElementById("welcomeMessage");

  if (!element) {
    return;
  }

  element.textContent = message;

  if (type === "error") {
    element.style.color = "#dc2626";
  } else {
    element.style.color = "#16a34a";
  }
}

/* ==========================================
   SHOW ITEM MESSAGE
========================================== */

function showItemMessage(message, type) {
  const element = document.getElementById("itemMessage");

  if (!element) {
    return;
  }

  element.textContent = message;

  if (type === "error") {
    element.style.color = "#dc2626";
  } else {
    element.style.color = "#16a34a";
  }

  setTimeout(
    () => {
      element.textContent = "";
    },

    3000,
  );
}

/* ==========================================
   SECURITY FUNCTION
========================================== */

function escapeHTML(text) {
  const div = document.createElement("div");

  div.textContent = text;

  return div.innerHTML;
}
