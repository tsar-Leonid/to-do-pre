//  объявлен через const и переименован в defaultItems
const defaultItems = [
	"Сделать проектную работу",
	"Полить цветы",
	"Пройти туториал по Реакту",
	"Сделать фронт для своего проекта",
	"Прогуляться по улице в солнечный день",
	"Помыть посуду",
];

const listElement = document.querySelector(".to-do__list");
const formElement = document.querySelector(".to-do__form");
const inputElement = document.querySelector(".to-do__input");

// items — текущий список задач на странице, он перезаписывается в обработчиках,
// поэтому объявлен через let 
let items = [];

// Возвращает сохранённый список задач из локального хранилища
// Если его там ещё нет — возвращает предустановленный список defaultItems.
function loadTasks() {
	const savedTasks = localStorage.getItem("tasks");

	return savedTasks ? JSON.parse(savedTasks) : defaultItems;
}

// Создаёт готовый элемент задачи на основе шаблона, навешивает обработчики
// на все кнопки и возвращает готовую разметку
function createItem(item) {
	const template = document.getElementById("to-do__item-template");
	const clone = template.content.querySelector(".to-do__item").cloneNode(true);
	const textElement = clone.querySelector(".to-do__item-text");
	const deleteButton = clone.querySelector(".to-do__item-button_type_delete");
	const duplicateButton = clone.querySelector(".to-do__item-button_type_duplicate");
	const editButton = clone.querySelector(".to-do__item-button_type_edit");

	textElement.textContent = item;

	// Обработчик удаления: убирает элемент со страницы и обновляет хранилище
	deleteButton.addEventListener("click", function () {
		clone.remove();
		items = getTasksFromDOM();
		saveTasks(items);
	});

	// Обработчик копирования: копия задачи добавляется в начало списка
	duplicateButton.addEventListener("click", function () {
		const itemName = textElement.textContent;
		const newItem = createItem(itemName);

		listElement.prepend(newItem);
		items = getTasksFromDOM();
		saveTasks(items);
	});

	// Исправлено: атрибут contenteditable устанавливается
	// через свойство DOM-элемента textElement.contentEditable, а не через setAttribute
	editButton.addEventListener("click", function () {
		textElement.contentEditable = true;
		textElement.focus();
	});

	// Добавлено: по клавише Enter редактирование
	// завершается, и перевод строки не попадает в сохраняемый текст задачи
	textElement.addEventListener("keydown", function (evt) {
		if (evt.key === "Enter") {
			evt.preventDefault();
			textElement.blur();
		}
	});

	// исправлено: вместо setAttribute("contenteditable", "false")
	// логический атрибут снимается присваиванием свойству textElement.contentEditable = false
	textElement.addEventListener("blur", function () {
		textElement.contentEditable = false;
		items = getTasksFromDOM();
		saveTasks(items);
	});

	return clone;
}

// Собирает тексты всех задач с текущей разметки и возвращает их массивом строк
function getTasksFromDOM() {
	const itemsNamesElements = document.querySelectorAll(".to-do__item-text");
	const tasks = [];

	itemsNamesElements.forEach(function (item) {
		tasks.push(item.textContent);
	});

	return tasks;
}

// Сохраняет переданный массив задач в локальное хранилище в виде JSON-строки
function saveTasks(tasks) {
	localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Добавление новой задачи через форму.
formElement.addEventListener("submit", function (evt) {
	evt.preventDefault();

	// Добавлено: trim() убирает пробелы по краям ввода,
	// а пустая задача не добавляется
	const item = inputElement.value.trim();

	if (item.length === 0) {
		return;
	}

	listElement.prepend(createItem(item));

	items = getTasksFromDOM();
	saveTasks(items);

	inputElement.value = "";
});

// Вывод задач при загрузке страницы: сначала получаем список,
// затем для каждой задачи создаём разметку и добавляем в контейнер.
items = loadTasks();

items.forEach(function (item) {
	listElement.append(createItem(item));
});