// const { createElement } = require("react");

const todoForm = document.querySelector('form');
const todoInput = document.getElementById('todo-inp');
const todoListUL = document.getElementById('todo-list');
const todoSublist = document.getElementById('todo-sub-list');
const addBtn = document.querySelector('.addBtn');
const searchInp = document.getElementById('searchInp');
const noTasks = document.querySelector('.noTasks');
const deleteAll = document.querySelector('.deleteAll');
const addSubTodo = document.querySelector('.addSubTodo');
const addSubTodoForm = document.getElementById('addSubTodoForm');
const inputSubTodo = document.getElementById('inputSubTodo');
const select = document.getElementById('select');

const dateInput = document.querySelector('.dateInput');

const overLay = document.querySelector('.overLay');
const addSubTaskDiv = document.querySelector('.addSubTaskDiv');


const comp = document.getElementById('completed');
const act = document.getElementById('active');
// const allBtn = document.getElementById('all');
// const activeBtn = document.getElementById('active')
// const completedBtn = document.getElementById('completed')
const filterBtns = document.querySelectorAll('.filterBtn')


if(dateInput) {
    let today = dateInput.value = new Date().toISOString().split('T')[0];
    dateInput.min = today;
}






dateInput.addEventListener('change', (e) => {
    console.log('dateInput.value', e.target.value)
})

todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addTodo();
})

let mood = 'add'
let tmp;
let mood2 = 'add'
let tmp2;

let allTodos = getTodos();


// ⚡ إضافة الـMap والـsync function
let todosMap = new Map();

function syncTodosMap() {
    todosMap = new Map(allTodos.map(t => [t.id, t]));
}

syncTodosMap();

let openTodosTexts = new Set();


let draggedElement = null;
let draggedIndex = null;



searchInp.addEventListener('keyup', (e) => {
    inputValue = e.target.value;
    searchFilter(inputValue)
})

function searchFilter(value) {
    if (value.trim() === '') {
        filterData(currentFilt);
        noTasks.classList.remove('show')
        return;
    }
    const searchValue = value.toLowerCase();
    
    let searchType = allTodos;
    if(currentFilt === 'active') {
        searchType = allTodos.filter(t => !t.completed);
    }else if(currentFilt === 'completed') {
        searchType = allTodos.filter(t => t.completed)
    }


    let searchResult = searchType.filter(task => 
        task.text.toLowerCase().includes(searchValue)
    )

    if(searchResult.length === 0) {
        noTasks.classList.add('show')
    }else{
        noTasks.classList.remove('show')
    }

    // if(searchResult.length === 0 || searchResult.length === 0 && currentFilt === 'active') {
    //     noTasks.classList.add('show')
    // }else{
    //     noTasks.classList.remove('show')
    // }

    updateTodoList(searchResult)
    
}


let currentFilt = sessionStorage.getItem('currentFilter') || 'all'
document.getElementById(currentFilt).classList.add('active')
filterData(currentFilt)
updateCounts()

filterBtns.forEach((btn) => {
    
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active')
        currentFilt = btn.id
        sessionStorage.setItem('currentFilter', currentFilt)
        filterData(currentFilt)
    })
    
})

function filterData(dataType) {
    if(dataType === 'all') {
        updateTodoList()
        deleteAll.classList.remove('show')
        searchInp.value = ''
        noTasks.classList.remove('show')
    }else if(dataType === 'active'){
        let filterData = allTodos.filter(t => !t.completed)
        updateTodoList(filterData)
        deleteAll.classList.remove('show')
        searchInp.value = ''
        noTasks.classList.remove('show')
    }else if(dataType === 'completed'){
        let filterData = allTodos.filter(t => t.completed)
        if(filterData.length > 1) {
            deleteAll.classList.add('show')
        }else{
            deleteAll.classList.remove('show')
        }
        updateTodoList(filterData)
        searchInp.value = ''
        noTasks.classList.remove('show')
    }
}

overLay.onclick = () => {
    addSubTaskDiv.classList.remove('show')
    overLay.classList.remove('show')

    inputSubTodo.value = '';
    select.value = 'normal';
    dateInput.value = new Date().toISOString().split('T')[0];
    mood2 = 'add'
    addSubTodo.innerHTML = 'Add'
}

let undoTimer = null;
let deletedItems = [];
let countdownInterval = null;

const progressBar = document.querySelector('.progress-bar');
const fix = document.querySelector('.fix')
deleteAll.onclick = () => {
    if(confirm('are you sure? you want to delete all completed tasks')) {
        const completedTodos = allTodos.filter(t => t.completed);
        completedTodos.forEach(todo => {
            document.querySelector(`[data-id="${todo.id}"]`)?.remove()
        })
        deleteAll.classList.remove('show')
        fix.classList.add('show')
        deletedItems = [...completedTodos]
        currentFilt = 'all'
        sessionStorage.setItem('currentFilter', currentFilt)
        filterBtns[0].classList.add('active')
        filterBtns[2].classList.remove('active')
        comp.disabled = true;
        filterData(currentFilt)

        let timeLeft = 5
        let timePasse = 0
        console.log(progressBar)
        countdownInterval = setInterval(() => {
            timeLeft--
            timePasse = 5 - timeLeft
            progressBar.style.width = ((5 - timePasse) / 5 * 100) + '%';
            
            if(timeLeft === 0) {
                clearInterval(countdownInterval);
                timePasse = 0
                timeLeft = 5
                
            }
        }, 1000)
        undoTimer = setTimeout(() => {
            fix.classList.remove('show')

            completedTodos.forEach(t => todosMap.delete(t.id));
            allTodos  = allTodos.filter(t => !t.completed);
            saveTodo()
            filterData(currentFilt);
            updateCounts();
        }, 5000)
    }
}

function undoBtn() {
    clearTimeout(undoTimer)
    fix.classList.remove('show')
    deleteAll.classList.add('show')
    deletedItems.forEach(todo => {
        const todoItem = createToDo(todo);
        todoListUL.append(todoItem);
    })
    updateTodoList()
    deletedItems = []
    updateCounts();

    clearInterval(countdownInterval);
    progressBar.style.width = '100%';
    currentFilt = 'completed'
    sessionStorage.setItem('currentFilter', currentFilt)
    filterBtns[2].classList.add('active')
    filterBtns[0].classList.remove('active')
    comp.disabled = false;
    filterData(currentFilt)
}

function updateCounts() {
    if(allTodos.length === 0) {
        filterBtns.forEach(b => b.classList.add('disappear'))
        searchInp.classList.add('disappear')
    }else{
        filterBtns.forEach(b => b.classList.remove('disappear'))
        searchInp.classList.remove('disappear')
    }
    
    let activeCount = 0, completeCount = 0;
    for(let i = 0; i < allTodos.length; i++) {
        if(allTodos[i].completed) {
            completeCount++
        }else{
            activeCount++
        }
    }

    if(completeCount === 0){
        comp.disabled = true
    }else{
        comp.disabled = false
    }
    if(activeCount === 0) {
        act.disabled = true
    }else{
        act.disabled = false
    }



    if(completeCount === 0 && currentFilt === 'completed') {
        currentFilt = 'active';
        filterData('active')
        sessionStorage.setItem('currentFilter', 'active');
        comp.classList.remove('active')
        // filterBtns.forEach(b => b.classList.remove('active'));
        filterBtns[1].classList.add('active')
    }
    if(activeCount === 0 && currentFilt === 'active') {
        currentFilt = 'completed';
        filterData('completed')
        sessionStorage.setItem('currentFilter', 'completed');
        act.classList.remove('active')
        // filterBtns.forEach(b => b.classList.remove('active'));
        filterBtns[2].classList.add('active')
    }
}


function addTodo() {
    let todoText = todoInput.value.trim();
    if(todoText.length > 0){
        if(mood === 'add'){
            const todoObj = {
                id: Math.trunc(Date.now() + Math.random()),
                text: todoText,
                completed: false,
                subTasks: [],
                createdAt: new Date().toDateString(),
            };
            allTodos.unshift(todoObj);
            todosMap.set(todoObj.id, todoObj)
            console.log(allTodos)
        }else{
            allTodos[tmp].text = todoText;
            addBtn.textContent = 'i Got This'
            mood = 'add'
        }
        updateTodoList();
        saveTodo()
        filterData(currentFilt)
        todoInput.value = '';
        updateCounts()
    }else if (mood === 'edit' && todoText.length === 0){
        alert('Make an edit')
    }else{
        alert('Type a Todo')
    }
}


function updateTodoList(todosToShow = allTodos){
    todoListUL.innerHTML = '';
    todosToShow.forEach((todo, todoIndex) => {
        const todoItem = createToDo(todo, todoIndex)
        todoListUL.append(todoItem)
    })
    const {com, act} = allTodos.reduce((acc, todo) => {
        todo.completed ? acc.com++ : acc.act++;
        return acc
    }, { com: 0, act: 0 })
    filterBtns[0].innerHTML = `All (${allTodos.length})`
    filterBtns[1].innerHTML = `Active (${act})`
    filterBtns[2].innerHTML = `Completed (${com})`
}


let currentTodoForSubTask = null;
let currentSubTaskIndex = null;

addSubTodoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let val = inputSubTodo.value;
    console.log('currentTodoForSubTask', currentTodoForSubTask)
    if(val.trim().length > 0 && currentTodoForSubTask){
        const subTaskObj = {
            text: val,
            completed: false,
            priority: select.value,
            todoAt: dateInput.value,
            createdAt: new Date().toDateString(),
        }
        if(mood2 === 'add'){
            currentTodoForSubTask.subTasks.unshift(subTaskObj);
        }else{
            const realIndex = allTodos.indexOf(currentTodoForSubTask);
            allTodos[realIndex].subTasks[currentSubTaskIndex] = subTaskObj;
            addSubTodo.innerHTML = 'Add'
            mood2 = 'add'
        }
        checkMainTaskCompletion(currentTodoForSubTask)
        saveTodo();
        updateTodoList();
        inputSubTodo.value = '';
        console.log(allTodos)
        addSubTaskDiv.classList.remove('show')
        overLay.classList.remove('show')
    }else{
        alert('Type a Sub Todo');
    }
})

function createToDo(todo, todoIndex) {
    let todoId = 'todo-'+todoIndex
    let todoLi = document.createElement('li');
    todoLi.className = 'todo'
    todoLi.setAttribute('data-id', todo.id);
    todoLi.draggable = true;


    let totalSubTasks = todo.subTasks.length;
    let completedSubTasks = todo.subTasks.filter(st => st.completed).length;
    let progressPercentage = totalSubTasks > 0 ? (completedSubTasks / totalSubTasks) * 100 : 0;
    
    console.log('totalSubTasks', totalSubTasks)

    todoLi.innerHTML = `
    <div class="mainTask ${todo.subTasks.length > 0 ? 'progress' : ''}"  style="--progress: ${progressPercentage}%" >
        <input class="non" type="checkbox" name="chk" id="${todoId}">
        <label class="custom-chkbox" for="${todoId}">
            <svg fill="transparent" xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#e3e3e3"><path d="M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z"/></svg>
        </label>

        <label for="${todoId}" class="todo-text">${todo.text}</label>
        
        <div class="btns">
            <p class="subTasksNum">${todo.subTasks.length > 0 ? `Sub Tasks (${todo.subTasks.length})` : ''}</p>
            <button class="addSubTask">+</button>
            <button class="editBtn" id="edit">
                <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#e3e3e3"><path d="M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Zm640-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z"/></svg>
            </button>
            <button class="deleteBtn" id="delete">
                <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#e3e3e3"><path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z"/></svg>
            </button>
        </div>
    </div>
    <ul class="subTasksUl"></ul>
    `
    const mainTask = todoLi.querySelector('.mainTask')
    
    if(todo.subTasks.length === 0) {
        mainTask.classList.add('edi')
    }else{
        mainTask.classList.remove('edi')
    }

    mainTask.addEventListener('click', () => {
        todo.subTasks.length > 0 && todoLi.classList.toggle('clicko');
        // احفظ/امسح من الـ Set
        if(todoLi.classList.contains('clicko')) {
            openTodosTexts.add(todo.text);
        } else {
            openTodosTexts.delete(todo.text);
        }
    });
    if(openTodosTexts.has(todo.text)) {
        todoLi.classList.add('clicko');
    }


    const checkBox = todoLi.querySelector('input');
    checkBox.addEventListener('change', () => {
    const CurrentTodo  = todosMap.get(todo.id);
    // const realIndex  = allTodos.indexOf(todo);

        if(totalSubTasks > 0 && !CurrentTodo.completed) {
            if(confirm('Mark all subTasks as Done!')) {
                CurrentTodo.completed = checkBox.checked;
                CurrentTodo.subTasks.forEach((sub) => sub.completed = true)
            }
        }else if(totalSubTasks > 0 && CurrentTodo.completed) {
            if(confirm('Mark all subTasks as Incomplete!')) {
                CurrentTodo.completed = checkBox.checked;
                CurrentTodo.subTasks.forEach((sub) => sub.completed = false)
            }
        }else{
            CurrentTodo.completed = checkBox.checked;
        }
        filterData(currentFilt)
        saveTodo()
        updateCounts()

    })
    checkBox.checked = todo.completed;





    // const customCheckbox = todoLi.querySelector('.custom-chkbox');
    // customCheckbox.addEventListener('click', (e) => {
    //     e.stopPropagation(); // ✅ مهم جداً
    // });

    const deleteBtn = todoLi.querySelector('.deleteBtn');
    deleteBtn.addEventListener('click', () => {
        const currentTodo = todosMap.get(todo.id);
        if(currentTodo) {
            const realIndex  = allTodos.indexOf(currentTodo);
            deleteTodoItem(currentTodo, realIndex)
            filterData(currentFilt)
        }
    })

    const editBtn = todoLi.querySelector('.editBtn');
    editBtn.addEventListener('click', () => {
        const currentTodo = todosMap.get(todo.id);
        if(currentTodo) {
            const realIndex = allTodos.indexOf(currentTodo);
            editTodoItem(currentTodo, realIndex)
            filterData(currentFilt)
        }
    })

    
    
    // addSubTask
    const addSubTaskBtn = todoLi.querySelector('.addSubTask');
    addSubTaskBtn.addEventListener('click', () => {
        // e.stopPropagation()
        // const realIndex = allTodos.indexOf(todo);
        inputSubTodo.focus()
        currentSubTaskIndex = null;
        currentTodoForSubTask = todo;
        addSubTaskDiv.classList.add('show')
        overLay.classList.add('show')
    })


    // Sub Tasks

    let sor = todo.subTasks.sort((a,b) => a.completed - b.completed)

    const subTaskUl = todoLi.querySelector('.subTasksUl');
    sor.forEach((subtask, subIndex) => {
        let subTodoId = `subtodo-${todoIndex}-${subIndex}`
        const subTaskLi = document.createElement('li');
        subTaskLi.classList.add('li-subTask')
        subIndex === 0 && mainTask.classList.add('withSubTasks')
        subTaskLi.innerHTML = `
        <div class="subTask">
            <input class="non" type="checkbox" name="chk" id="${subTodoId}">
            <label class="custom-chkbox" for="${subTodoId}">
                <svg fill="transparent" xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#e3e3e3"><path d="M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z"/></svg>
            </label>

            <label for="${subTodoId}" class="todo-text todo-text-sub"><div class="dependsOnPriority ${subtask.priority === 'medium' ? 'medium' : subtask.priority === 'high' ? 'high' : '' } "></div>${subtask.text}</label>
            
            <div class="btns">
                <p class="duoDate">Duo Date: ${subtask.todoAt}</p>
                <button class="editBtn" id="editSubTask">
                    <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#e3e3e3"><path d="M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Zm640-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z"/></svg>
                </button>
                <button class="deleteBtn" id="deleteSubTask">
                    <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#e3e3e3"><path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z"/></svg>
                </button>
            </div>
        </div>
        `;
        subTaskUl.appendChild(subTaskLi);


        const checkBoxSub = subTaskLi.querySelector('input');
        checkBoxSub.addEventListener('change', () => {
            const currentTodo = todosMap.get(todo.id);
            if(currentTodo) {
                const realIndex  = allTodos.indexOf(currentTodo);
                allTodos[realIndex].subTasks[subIndex].completed = checkBoxSub.checked;
                if(checkBoxSub.checked) {  // ✅ دي القيمة الجديدة!
                    subTaskLi.classList.add('changeOpa');
                } else {
                    subTaskLi.classList.remove('changeOpa');  // ✅ مهم تشيلها لو unchecked
                }
                checkMainTaskCompletion(todo)
                filterData(currentFilt)
                saveTodo()
                updateCounts()
            }
        })
        checkBoxSub.checked = subtask.completed;
        if(subtask.completed) {
            subTaskLi.classList.add('changeOpa');
        }
        
        const editSubTask = subTaskLi.querySelector('.editBtn');
        editSubTask.addEventListener('click', () => {
            currentTodoForSubTask = todo;
            addSubTaskDiv.classList.add('show')
            overLay.classList.add('show')

            editSubTaskFN(subtask, subIndex)
        })
        
        const deleteSubBtn = subTaskLi.querySelector('.deleteBtn');
        deleteSubBtn.addEventListener('click', () => {
            const currentTodo = todosMap.get(todo.id);
            if(!currentTodo) return;

            const realIndex = allTodos.indexOf(currentTodo);  // ← جيب الـ todo index
            if(subtask.completed) {
                allTodos[realIndex].subTasks.splice(subIndex,1)
                saveTodo() 
            }else{
                const result = confirm(
            `You didn't finish the task!
Are you sure?`
                )
                if(result) {
                    allTodos[realIndex].subTasks.splice(subIndex,1)
                    saveTodo()
                }
            }
            checkMainTaskCompletion(todo);
            updateTodoList();
            updateCounts();
        })
    })




    // Drag and Drop Events
    todoLi.addEventListener('dragstart', handleDragStart);
    todoLi.addEventListener('dragover', handleDragOver);
    todoLi.addEventListener('drop', handleDrop);
    todoLi.addEventListener('dragend', handleDragEnd);
    todoLi.addEventListener('dragleave', handleDragLeave);

    return todoLi
}


function editSubTaskFN(subtask, subIndex) {
    inputSubTodo.focus()
    inputSubTodo.value = subtask.text;
    select.value = subtask.priority;
    dateInput.value = subtask.todoAt;
    mood2 = 'edit'
    addSubTodo.innerHTML = 'Done'
    currentSubTaskIndex = subIndex;

}

function checkMainTaskCompletion(todo){
    const currentTodo = todosMap.get(todo.id);
    if(!currentTodo) return;
    const realIndex  = allTodos.indexOf(currentTodo);
    // allTodos[todoIndex].completed = checkBox.checked;
    if(allTodos[realIndex].subTasks.length > 0) {
        let allComplete = allTodos[realIndex].subTasks.every(sub => sub.completed);
        if(allComplete) {
            allTodos[realIndex].completed = true
        }else{
            allTodos[realIndex].completed = false
        }
    }
}


function editTodoItem(todo, index) {
    todoInput.focus()
    todoInput.value = todo.text;
    mood = 'edit'
    addBtn.textContent = 'Done'
    tmp = index
}

function saveTodo() {
    localStorage.setItem('todos', JSON.stringify(allTodos))
}

function getTodos() {
    let loc = localStorage.getItem('todos') || '[]';
    return JSON.parse(loc)
}



function deleteTodoItem(todo, todoIndex) {
    if(todo.completed) {
        allTodos.splice(todoIndex,1)
        todosMap.delete(todo.id);
        saveTodo() 
    }else{
        const result = confirm(
            `You didn't finish the task!
Are you sure?`
        )
        if(result) {
            allTodos.splice(todoIndex,1)
            todosMap.delete(todo.id);
            saveTodo()
        }
    }
    updateTodoList()
    updateCounts()
}

// function deleteSubTodo(subTodo, subTodoIndex){
//     if(to)
// }





// //////////////////////////////

function handleDragStart(e) {
    draggedElement = e.target;
    const todoText = draggedElement.querySelector('.todo-text').textContent;
    
    // نجيب الـ todo الأصلي من allTodos
    draggedIndex = allTodos.findIndex(t => t.text === todoText);
    
    draggedElement.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragOver(e) {
    e.preventDefault(); // مهم جداً عشان الـ drop يشتغل
    e.dataTransfer.dropEffect = 'move';
    
    const targetElement = e.target.closest('.todo');
    if (!targetElement || targetElement === draggedElement) return;
    
    // نتأكد إن الـ completed status متطابق
    const draggedTodo = allTodos[draggedIndex];
    const targetText = targetElement.querySelector('.todo-text').textContent;
    const targetTodo = allTodos.find(t => t.text === targetText);
    
    if (draggedTodo.completed !== targetTodo.completed) {
        return; // ممنوع نحط active فوق completed أو العكس
    }
    
    // نحدد فوق ولا تحت
    const rect = targetElement.getBoundingClientRect();
    const middle = rect.top + rect.height / 2;
    
    // ننضف أي styling قديم
    document.querySelectorAll('.todo').forEach(el => {
        el.classList.remove('drag-over', 'drag-over-bottom');
    });
    
    if (e.clientY < middle) {
        targetElement.classList.add('drag-over'); // فوق
    } else {
        targetElement.classList.add('drag-over-bottom'); // تحت
    }
}

function handleDrop(e) {
    e.preventDefault();
    
    const targetElement = e.target.closest('.todo');
    if (!targetElement || targetElement === draggedElement) return;
    
    const draggedTodo = allTodos[draggedIndex];
    const targetText = targetElement.querySelector('.todo-text').textContent;
    const targetTodo = allTodos.find(t => t.text === targetText);
    
    // نتأكد إن الـ completed status متطابق
    if (draggedTodo.completed !== targetTodo.completed) {
        return;
    }
    
    const targetIndex = allTodos.indexOf(targetTodo);
    
    // نحدد فوق ولا تحت
    const rect = targetElement.getBoundingClientRect();
    const middle = rect.top + rect.height / 2;
    const dropAbove = e.clientY < middle;
    
    // نعيد الترتيب في allTodos
    allTodos.splice(draggedIndex, 1); // نحذف من المكان القديم
    
    let newIndex = allTodos.indexOf(targetTodo);
    if (!dropAbove) {
        newIndex++; // لو تحت، نزود 1
    }
    
    allTodos.splice(newIndex, 0, draggedTodo); // نحط في المكان الجديد
    
    // نحفظ ونحدث
    saveTodo()
    filterData(currentFilt);
}

function handleDragEnd(e) {
    draggedElement.classList.remove('dragging');
    
    // ننضف كل الـ styling
    document.querySelectorAll('.todo').forEach(el => {
        el.classList.remove('drag-over', 'drag-over-bottom');
    });
    
    draggedElement = null;
    draggedIndex = null;
}

function handleDragLeave(e) {
    const targetElement = e.target.closest('.todo');
    if (targetElement) {
        targetElement.classList.remove('drag-over', 'drag-over-bottom');
    }
}