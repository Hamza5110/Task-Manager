// console.log("Hello");

let title = document.getElementById("title");
let description = document.getElementById("description");
let dueDate = document.getElementById("due-date");
let workStatus = document.getElementById("workStatus");

let submit = document.getElementById("submit");
let viewTask = document.getElementById("showTask");

let completedT = document.getElementById("completedTask");
let pendingT = document.getElementById("pendingTask");
let failT = document.getElementById("failTask");

let searchTask = document.getElementById("search");
let filterStatus = document.getElementById("filterStatus");

let fetch = document.getElementById("fetch");

let taskArry = JSON.parse(localStorage.getItem("tasks")) || [];
let taskId = taskArry.length > 0 ? taskArry[taskArry.length - 1].id + 1 : 0;

let arrayOnline = JSON.parse(localStorage.getItem("arrayOnline")) || [];

display();

console.log(taskArry);
console.log(arrayOnline);

submit.addEventListener("click", function () {
  if (title.value === "" || description.value === "" || !dueDate.value) {
    alert("Please fill all field!");
    return;
  }

  //   console.log(`The Due Date is:  ${dueDate.value} `);

  addTask(
    title.value,
    description.value,
    workStatus.value,
    dueDate.value.toLocaleString(),
  );

  title.value = "";
  description.value = "";
  workStatus.value = "Pending";
  dueDate.value = "";
});

function addTask(titl, desc, stat, dueDate) {
  let task = new Task(
    taskId++,
    titl,
    desc,
    stat,
    dueDate,
    new Date().toLocaleString(),
  );
  taskArry.push(task);
  // console.log(taskArry);
  saveToLocalStorage();

  display();
  showNotification("Task Added", `"${titl}" added successfully`);
  getStatistic();
  showChart();
}

function deleteTask(id) {
  let task = taskArry.filter((task) => task.id === id);
  taskArry = taskArry.filter((task) => task.id !== id);
  saveToLocalStorage();
  display();
  showNotification("Task Delete", `"${task.title} delete successfully"`);
  getStatistic();
  showChart();
}

function updateStatus(id) {
  let task = taskArry.find((task) => task.id === id);
  if (task) {
    if (task.taskStatus === "Pending") {
      task.taskStatus = "Done";
      showNotification(
        "Task Updated",
        `"${task.title}" status has been successfully updated to Done`,
      );
    } else if (task.taskStatus === "Done") {
      task.taskStatus = "Fail";
      showNotification(
        "Task Updated",
        `"${task.title} status has been successfully updated to Fail"`,
      );
    } else {
      task.taskStatus = "Pending";
      showNotification(
        "Task Updated",
        `"${task.title} status has been successfully updated to Pending"`,
      );
    }
  }
  saveToLocalStorage();
  display();
  getStatistic();
  showChart();
}

function getStatistic() {
  let comp = taskArry.filter((task) => task.taskStatus === "Done").length;
  let fail = taskArry.filter((task) => task.taskStatus === "Fail").length;
  let pending = taskArry.filter((task) => task.taskStatus === "Pending").length;

  completedT.innerText = comp;
  failT.innerText = fail;
  pendingT.innerText = pending;
}

getStatistic();

searchTask.addEventListener("keyup", function () {
  display(searchTask.value.toLowerCase());
});

function saveToLocalStorage() {
  localStorage.setItem("tasks", JSON.stringify(taskArry));
  localStorage.setItem("arrayOnline", JSON.stringify(arrayOnline));
}

filterStatus.addEventListener("change", function () {
  filterTasks(this.value);
});

function filterTasks(status) {
  let filtered;

  if (status === "All") {
    filtered = taskArry;
  } else if (status === "Newest") {
    let latestSorted = [...taskArry].sort((a, b) => {
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
    filtered = latestSorted;
  } else if (status === "Oldest") {
    let oldSorted = [...taskArry].sort((a, b) => {
      return new Date(a.createdAt) - new Date(b.createdAt);
    });
    filtered = oldSorted;
  } else {
    filtered = taskArry.filter(
      (task) => task.taskStatus.toLowerCase() === status.toLowerCase(),
    );
  }

  displayFiltered(filtered);
}

function displayFiltered(tasks) {
  if (tasks.length === 0) {
    viewTask.innerText = "No tasks found";
    return;
  }

  let table = `
    <table border="1" cellpadding="10">
      <tr>
        <th>Title</th>
        <th>Description</th>
        <th>Status</th>
        <th>Due Date</th>
        <th>CreatedAt</th>
        <th>Actions</th>
      </tr>
    `;

  tasks.forEach((task) => {
    table += `
        <tr>
            <td>${task.title}</td>
            <td>${task.description}</td>
            <td>${task.taskStatus}</td>
            <td>${task.dueDate}</td>
            <td>${task.createdAt}</td>
            <td>
                <button onclick="deleteTask(${task.id})">Delete</button>
                <button onclick="updateStatus(${task.id})">Update</button>
            </td>
        </tr>
        `;
  });

  table += "</table>";
  viewTask.innerHTML = table;
}

function display(searchText = "") {
  if (taskArry.length === 0) {
    viewTask.innerText = "No Task Added Yet";
    return;
  }

  let filteredTasks = taskArry.filter((task) =>
    task.title.toLowerCase().includes(searchText),
  );

  if (filteredTasks.length === 0) {
    viewTask.innerText = "No matching tasks found";
    return;
  }

  let table = `
    <table border="1" cellpadding="10">
      <tr>
        <th>Title</th>
        <th>Description</th>
        <th>Status</th>
        <th>Due Date</th>
        <th>CreatedAt</th>
        <th>Actions</th>
      </tr>
  `;

  filteredTasks.forEach((task) => {
    table += `
    <tr>
        <td>${task.title}</td>
        <td>${task.description}</td>
        <td>${task.taskStatus}</td>
        <td>${task.dueDate}</td>
        <td>${task.createdAt}</td>
        <td>
        <button onclick="deleteTask(${task.id})">Delete</button>
        <button onclick="updateStatus(${task.id})">Update</button>
        </td>
    </tr>
    `;
  });

  table += "</table>";
  viewTask.innerHTML = table;
}

function showChart() {
  let comp = taskArry.filter((task) => task.taskStatus === "Done").length;
  let fail = taskArry.filter((task) => task.taskStatus === "Fail").length;
  let pending = taskArry.filter((task) => task.taskStatus === "Pending").length;

  const xArray = ["Completed", "Fail", "Pending"];
  const yArray = [comp, fail, pending];

  //   console.log(yArray);

  const layout = { title: "Task Manager" };

  const data = [{ labels: xArray, values: yArray, hole: 0.2, type: "pie" }];

  Plotly.newPlot("myPlot", data, layout);
}

showChart();

function showNotification(title, message) {
  if (Notification.permission === "granted") {
    new Notification(title, { body: message });
  } else if (Notification.permission !== "denied") {
    Notification.requestPermission().then((permission) => {
      if (permission === "granted") {
        new Notification(title, { body: message });
      }
    });
  }
}

class Task {
  constructor(id, title, description, taskStatus, dueDate, createdAt) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.taskStatus = taskStatus;
    this.dueDate = dueDate;
    this.createdAt = createdAt;
  }
}

class TaskOnline {
  constructor(id, userId, todo, completed) {
    this.id = id;
    this.userId = userId;
    this.todo = todo;
    this.completed = completed;
  }
}

async function fetchTask() {
  console.log("Enter fetchTask");
  const displayArea = document.getElementById("showFetchTask");

  try {
    
  const limit = document.getElementById('taskLimit').value || 3;

    let response = await window.fetch(
      `https://dummyjson.com/todos?limit=${limit}&skip=0`,
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    let data = await response.json();

    // console.log(data);

    const tasks = data.todos.map(
      (item) => new TaskOnline(item.id, item.userId, item.todo, item.completed),
    );

    arrayOnline = [...tasks];

    saveToLocalStorage();

    displayFetchData(tasks);
  } catch (e) {
    console.log(`The Error in Catch is: ${e}`);
    displayArea.innerText = "Failed to load data.";
  }
}


function displayFetchData(fetchedData) {
  let showFetchTask = document.getElementById("showFetchTask");

  if (fetchedData.length === 0) {
    viewTask.innerText = "No Task Added Yet";
    return;
  }

  if (fetchedData.length === 0) {
    showFetchTask.innerText = "No matching tasks found";
    return;
  }

  let table = `
    <table border="1" cellpadding="10">
      <tr>
        <th>ID</th>
        <th>UserID</th>
        <th>Todo</th>
        <th>Status</th>
        <th>Actions</th>
      </tr>
  `;

  fetchedData.forEach((task) => {
    let status = task.completed === true ? "Done" : "Pending";
    table += `
    <tr>
        <td>${task.id}</td>
        <td>${task.userId}</td>
        <td>${task.todo}</td>
        <td>${status}</td>
        <td>
        <button onclick="deleteFetchedTask(${task.id})">Delete</button>
        <button onclick="updateFetchedStatus(${task.id})">Update</button>
        </td>
    </tr>
    `;
  });

  table += "</table>";
  showFetchTask.innerHTML = table;
}

displayFetchData(arrayOnline);

function deleteFetchedTask(id) {
  let task = arrayOnline.filter((task) => task.id === id);
  arrayOnline = arrayOnline.filter((task) => task.id !== id);
  saveToLocalStorage();
  displayFetchData(arrayOnline);
}

function updateFetchedStatus(id) {
  let task = arrayOnline.find((task) => task.id === id);
  console.log(task);
  if (task) {
    if (task.completed !== true) {
      task.completed = true;
      showNotification(
        "Task Updated",
        `"${task.id}" status has been successfully updated to Done`,
      );
    } else if (task.taskStatus === true) {
      task.taskStatus = false;
      showNotification(
        "Task Updated",
        `"${task.title} status has been successfully updated to Pending"`,
      );
    }
  }
  saveToLocalStorage();
  displayFetchData(arrayOnline);
}

document.getElementById('onlineSort').addEventListener("change", function () {
  sortOnline(this.value);
});

function sortOnline(value){

  let sorted = [...arrayOnline];

  if(value === "asc"){
    sorted = arrayOnline.sort((a, b)=> {
      return a.id - b.id;
    });
  }else if(value === "des"){
    sorted = arrayOnline.sort((a, b)=> {
      return b.id - a.id;
    });
  }
 
   displayFetchData(sorted);
}
