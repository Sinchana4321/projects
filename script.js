//  Java Quest - script.js (Updated for Backend)
//  Connects to Node.js + MongoDB backend
const API_URL = "http://localhost:3000/api";

let currentLevel = "";
let index = 0;
let score = 0;
let timeLeft = 30;
let timer;

const questions = {
    easy: [
        { q: "public static void ___(String[] args) { }", a: "main" },
        { q: "public ___ MyClass { }", a: "class" },
        { q: "MyClass obj = ___ MyClass();", a: "new" },
         { 
            q: `public class HelloWorld {
    public static void _(String[] args) {
        System.out._("Hello World");
        int x = _;
        String msg = "Welcome to _!";
        System.out._(msg);
    }
}`,
            a: ["main", "println", "0", "Java", "println"]
        },
          { 
            q: `public class Variables {
    public static void main(String[] args) {
        int x = _;
        double y = _;
        String name = "_";
        System.out._(name + " total: " + (x + y));
        x = x _ 5;
        System.out._("New x: " + x);
    }
}`,
            a: ["10", "20.5", "Alice", "println", "+", "println"]
        },
    ],
    medium: [
        { q: "class B ___ A { }", a: "extends" },
        { q: "for(int i=0; i<5; ___)", a: "i++" },
        { q: "public ___ void show() { }", a: "static" },
          { 
            q: `public class Conditional {
    public static void main(String[] args) {
        int x = 10;
        if(x _ 5){
            System.out._("x is greater than 5");
        } else {
            System.out._("x is not greater than 5");
        }
        x = x _ 3;
        System.out._("Updated x: " + x);
    }
}`,
            a: [">", "println", "+", "println"]
        },
         { 
            q: `public class ArrayExample {
    public static void main(String[] args) {
        int[] arr = {1,2,3,4,5};
        for(int i=0; i<arr._; i++){
            System.out._("Element: " + arr[i]);
        }
        int total = 0;
        for(int val : arr){
            total = total _ val;
        }
        System.out._("Total: " + total);
    }
}`,
            a: ["length","println","+","println"]
        }
    ],
    hard: [
        { q: "abstract class Test { abstract void ___(); }", a: "show" },
        { q: "interface A { void ___(); }", a: "run" },
        { q: "List<Integer> list = new ArrayList___();", a: "<>" },
         { 
            q: `class ExceptionExample {
    public static void main(String[] args) {
        try {
            int x = 5/_;
        } _ (ArithmeticException e) {
            System.out._("Cannot divide by zero");
        }
        System.out._("End program");
    }
}`,
            a: ["0","catch","println","println"]
        },
        { 
            q: `class ThreadExample extends Thread {
    public void _() {
        for(int i=0; i<3; i++){
            System.out._("Thread running: " + i);
        }
        int count = _;
        count = count _ 1;
        System.out._("Count: " + count);
    }
}`,
            a: ["run","0","+","println"]
        },
         { 
            q: `import java.util.ArrayList;
import java.util.List;

class ListExample {
    public static void main(String[] args) {
        List<Integer> list = new ArrayList___();
        list.add(10);
        list.add(20);
        int size = list._();
        System.out._("Size: " + size);
    }
}`,
            a: ["<>","size","println"]
        }
    ]
};

// ─────────────────────────────────────────
//  CHECK IF USER IS LOGGED IN
// ─────────────────────────────────────────
function checkLogin() {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "login.html";
    }
}

function startQuiz(level) {
    currentLevel = level;
    index = 0;
    score = 0;

    document.getElementById("levelSelect").classList.add("hidden");
    document.getElementById("quizBox").classList.remove("hidden");
    document.getElementById("levelTitle").innerText = level.toUpperCase() + " LEVEL";

    loadQuestion();
}

function loadQuestion() {
    clearInterval(timer);
    timeLeft = 30;

    document.getElementById("question").innerText = questions[currentLevel][index].q;
    document.getElementById("answer").value = "";
    document.getElementById("result").innerText = "Time left: " + timeLeft + " sec";

    startTimer();
}

function startTimer() {
    timer = setInterval(() => {
        timeLeft--;
        document.getElementById("result").innerText = "Time left: " + timeLeft + " sec";

        if (timeLeft === 0) {
            clearInterval(timer);
            index++;
            if (index < 5) {
                loadQuestion();
            } else {
                document.getElementById("finalSubmit").classList.remove("hidden");
            }
        }
    }, 1000);
}

function submitAnswer() {
    clearInterval(timer);

    let userAns = document.getElementById("answer").value.trim().toLowerCase();
    let correctAns = questions[currentLevel][index].a;

    if (userAns === correctAns) {
        score++;
        document.getElementById("result").innerText = "✅ Correct!";
    } else {
        document.getElementById("result").innerText = "❌ Wrong! Answer: " + correctAns;
    }

    index++;

    if (index < 5) {
        setTimeout(loadQuestion, 800);
    } else {
        document.getElementById("finalSubmit").classList.remove("hidden");
    }
}


//  SHOW SCORE — Also saves score to backend

async function showScore() {
    clearInterval(timer);

    document.getElementById("quizBox").classList.add("hidden");
    document.getElementById("scoreBox").classList.remove("hidden");
    document.getElementById("scoreText").innerText = "You scored " + score + " out of 5";

    // Save score to MongoDB via backend
    await saveScoreToBackend(score, currentLevel);
    await showLeaderboardPreview();
}
//  SAVE SCORE TO BACKEND
async function saveScoreToBackend(score, level) {
    const token = localStorage.getItem("token");

    if (!token) return; // Not logged in, skip saving

    try {
        const response = await fetch(`${API_URL}/quiz/saveScore`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token  // Send token for authentication
            },
            body: JSON.stringify({ score, level })
        });

        const data = await response.json();

        if (response.ok) {
            const el = document.getElementById("saveStatus");
            if (el) el.innerText = "✅ Score saved to your account!";
        }

    } catch (error) {
        console.error("Could not save score:", error);
    }
}

//  LOAD LEADERBOARD

async function showLeaderboardPreview() {
    try {
        const response = await fetch(`${API_URL}/quiz/leaderboard`);
        const data = await response.json();
        
        let html = '<h3>Top 5 Players:</h3><ol>';
        data.leaderboard.slice(0, 5).forEach(player => {
            html += `<li>${player.username} - ${player.bestScore}/5</li>`;
        });
        html += '</ol>';
        html += '<button onclick="location.href=\'leaderboard.html\'">View Full Leaderboard</button>';
        const previewDiv = document.getElementById('leaderboardPreview');
        if (previewDiv) {
            previewDiv.innerHTML = html;
        }
    } catch (error) {
        console.error('Could not load leaderboard preview:', error);
    }
}

//  LOGOUT

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
}

// Run login check when page loads
window.onload = checkLogin;