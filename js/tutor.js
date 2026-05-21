const TUTOR = (() => {
  const tasks = [
    {
      id: 1,
      title: 'Привет, мир!',
      description: 'Напишите программу, которая выводит на экран строку "Привет, мир!".',
      template: '# Напишите код здесь',
      tests: 'Должно вывести: Привет, мир!'
    },
    {
      id: 2,
      title: 'Сумма двух чисел',
      description: 'Даны два целых числа a и b. Напишите программу, которая вычисляет и выводит их сумму.\n\nПример: a = 5, b = 3 → вывод: 8',
      template: `a = 5\nb = 3\n# Напишите код здесь`,
      tests: 'a=5, b=3 → 8; a=-1, b=1 → 0; a=0, b=0 → 0'
    },
    {
      id: 3,
      title: 'Чётное или нечётное?',
      description: 'Напишите программу, которая проверяет, является ли число чётным. Если число чётное, выведите "Чётное", иначе — "Нечётное".\n\nПример: n = 4 → "Чётное", n = 7 → "Нечётное"',
      template: `n = 4\n# Напишите код здесь`,
      tests: 'n=4 → Чётное; n=7 → Нечётное; n=0 → Чётное'
    },
    {
      id: 4,
      title: 'Максимум из трёх',
      description: 'Напишите программу, которая находит максимальное из трёх чисел и выводит его.\n\nПример: a=10, b=25, c=7 → вывод: 25',
      template: `a = 10\nb = 25\nc = 7\n# Напишите код здесь`,
      tests: 'a=10,b=25,c=7 → 25; a=1,b=2,c=3 → 3; a=5,b=5,c=5 → 5'
    },
    {
      id: 5,
      title: 'Факториал числа',
      description: 'Напишите программу, которая вычисляет факториал числа n (n! = 1 × 2 × ... × n). n — целое неотрицательное число. 0! = 1.\n\nПример: n = 5 → вывод: 120',
      template: `n = 5\n# Напишите код здесь`,
      tests: 'n=5 → 120; n=0 → 1; n=3 → 6'
    },
    {
      id: 6,
      title: 'Палиндром',
      description: 'Напишите программу, которая проверяет, является ли строка палиндромом (читается одинаково слева направо и справа налево). Выведите "Да" или "Нет".\n\nПример: s = "топот" → "Да", s = "привет" → "Нет"',
      template: `s = "топот"\n# Напишите код здесь`,
      tests: 's="топот" → Да; s="привет" → Нет; s="а" → Да'
    },
    {
      id: 7,
      title: 'Таблица умножения',
      description: 'Напишите программу, которая выводит таблицу умножения для числа n от 1 до 10 в формате: "n * i = результат".\n\nПример для n=3:\n3 * 1 = 3\n3 * 2 = 6\n...\n3 * 10 = 30',
      template: `n = 3\n# Напишите код здесь`,
      tests: 'Для n=3 вывести 10 строк от "3 * 1 = 3" до "3 * 10 = 30"'
    },
    {
      id: 8,
      title: 'Счётчик слов',
      description: 'Напишите программу, которая считает количество слов в строке. Слова разделяются пробелами.\n\nПример: s = "Hello world from Python" → вывод: 4',
      template: `s = "Hello world from Python"\n# Напишите код здесь`,
      tests: 's="Hello world" → 2; s="one" → 1; s="" → 0'
    }
  ];

  let currentTaskIndex = 0;

  function getCurrentTask() {
    return tasks[currentTaskIndex];
  }

  function getAllTasks() {
    return tasks;
  }

  function getTaskCount() {
    return tasks.length;
  }

  function getCurrentIndex() {
    return currentTaskIndex;
  }

  function setTask(index) {
    if (index >= 0 && index < tasks.length) {
      currentTaskIndex = index;
      return true;
    }
    return false;
  }

  function nextTask() {
    if (currentTaskIndex < tasks.length - 1) {
      currentTaskIndex++;
      return true;
    }
    return false;
  }

  function prevTask() {
    if (currentTaskIndex > 0) {
      currentTaskIndex--;
      return true;
    }
    return false;
  }

  function isFirst() {
    return currentTaskIndex === 0;
  }

  function isLast() {
    return currentTaskIndex === tasks.length - 1;
  }

  return {
    getCurrentTask,
    getAllTasks,
    getTaskCount,
    getCurrentIndex,
    setTask,
    nextTask,
    prevTask,
    isFirst,
    isLast
  };
})();
