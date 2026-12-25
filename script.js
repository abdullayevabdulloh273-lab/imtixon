let apiUrl = "http://localhost:3000/products";
let products = [];

let search = document.getElementById("search");
let filterUsers = document.getElementById("filterUsers");
let sortedUsers = document.getElementById("sortedUsers");
let ageUser = document.getElementById("ageUser");
let post = document.getElementById("post");
let users = document.getElementById("users");

async function getProducts() {
  let res = await fetch(apiUrl);
  let data = await res.json();

  if (Array.isArray(data)) {
    products = data;
  } else if (data.products) {
    products = data.products;
  } else {
    products = [];
  }

  run();
}

function render(list) {
  users.innerHTML = "";

  if (list.length === 0) {
    users.innerHTML = "Hech narsa topilmadi";
    return;
  }

  for (let i = 0; i < list.length; i++) {
    let p = list[i];
    let rate = p.rating ? p.rating.rate : 0;
    let count = p.rating ? p.rating.count : 0;

    users.innerHTML += `
      <div class="card">
        <img src="${p.image}">
        <h4>${p.title}</h4>
        <p>${p.category}</p>
        <p class="price">$${p.price}</p>
        <p>Rating: ${rate} (${count})</p>
        <button onclick="editProduct('${p.id}')">Edit</button>
        <button onclick="deleteProduct('${p.id}')">Delete</button>
      </div>
    `;
  }
}

function run() {
  let text = search.value.toLowerCase();
  let filtered = [];

  for (let i = 0; i < products.length; i++) {
    let item = products[i];
    let matchText = item.title.toLowerCase().includes(text);

    let matchPrice = true;
    if (filterUsers.value === "20+") {
      matchPrice = item.price >= 20;
    }
    if (filterUsers.value === "20-") {
      matchPrice = item.price < 20;
    }

    if (matchText && matchPrice) {
      filtered.push(item);
    }
  }

  if (sortedUsers.value === "A-Z") {
    filtered.sort(function (a, b) {
      if (a.title > b.title) return 1;
      if (a.title < b.title) return -1;
      return 0;
    });
  }
  if (sortedUsers.value === "Z-A") {
    filtered.sort(function (a, b) {
      if (a.title < b.title) return 1;
      if (a.title > b.title) return -1;
      return 0;
    });
  }

  if (ageUser.value === "min-age") {
    filtered.sort(function (a, b) {
      return a.price - b.price;
    });
  }
  if (ageUser.value === "max-age") {
    filtered.sort(function (a, b) {
      return b.price - a.price;
    });
  }

  render(filtered);
}

post.onclick = async function () {
  let title = prompt("Nomi:");
  let price = Number(prompt("Narxi:"));
  let category = prompt("Kategoriya:") || "other";
  let description = prompt("Tavsif:") || "Yangi mahsulot";
  let image = prompt("Rasm linki:") || "https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png";

  if (!title || !price) return;

  await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: title,
      price: price,
      description: description,
      category: category,
      image: image,
      rating: {
        rate: 5,
        count: 1
      }
    })
  });

  getProducts();
};

async function editProduct(id) {
  let oldItem = null;
  for (let i = 0; i < products.length; i++) {
    if (String(products[i].id) === String(id)) {
      oldItem = products[i];
      break;
    }
  }
  if (!oldItem) return;

  let title = prompt("Yangi nom:", oldItem.title);
  let price = Number(prompt("Yangi narx:", oldItem.price));
  let category = prompt("Yangi kategoriya:", oldItem.category);
  let description = prompt("Yangi tavsif:", oldItem.description);

  if (!title || !price) return;

  await fetch(apiUrl + "/" + id, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: oldItem.id,
      title: title,
      price: price,
      description: description || oldItem.description,
      category: category || oldItem.category,
      image: oldItem.image,
      rating: oldItem.rating || { rate: 0, count: 0 }
    })
  });

  getProducts();
}

async function deleteProduct(id) {
  await fetch(apiUrl + "/" + id, {
    method: "DELETE"
  });

  getProducts();
}

search.oninput = run;
filterUsers.onchange = run;
sortedUsers.onchange = run;
ageUser.onchange = run;

getProducts();