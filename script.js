const compilerHTML = `
<div class="compiler-widget">

    <button id="compilerButton" class="compiler-button">
        ⌨ Compiler
    </button>

    <div id="compilerWindow" class="compiler-window">

        <div class="compiler-header">
            <h3>Online Compiler</h3>
            <button id="closeCompiler">✕</button>
        </div>

        <select id="compilerLanguage">
            <option>Loading languages...</option>
        </select>

        <textarea id="compilerCode"
            placeholder="Write your code here..."></textarea>

        <textarea id="compilerInput"
            placeholder="Enter input (optional)"></textarea>

        <button id="runCompiler">▶ Run Code</button>

        <div class="compiler-output">
            <h4>Output</h4>
            <pre id="compilerResult">Your output will appear here...</pre>
        </div>

    </div>
</div>
`;

document.body.insertAdjacentHTML("beforeend", compilerHTML);


// ELEMENTS

const compilerButton = document.getElementById("compilerButton");
const compilerWindow = document.getElementById("compilerWindow");
const closeCompiler = document.getElementById("closeCompiler");

const languageSelect = document.getElementById("compilerLanguage");
const codeInput = document.getElementById("compilerCode");
const programInput = document.getElementById("compilerInput");

const runButton = document.getElementById("runCompiler");
const resultBox = document.getElementById("compilerResult");


// JUDGE0 API

const API = "https://ce.judge0.com";


// AUTOMATIC LANGUAGE MAPPING

const pageLanguageMap = {

    "python": "python",
    "java": "java",
    "c": "c (",
    "cpp": "c++",

    "html": null,
    "css": null,

    "javascript": "javascript",
    "ruby": "ruby",
    "php": "php",
    "sql": "sql",

    "mysql": null,
    "csharp": "c#",

    "go": "go",
    "kotlin": "kotlin",
    "swift": "swift",
    "typescript": "typescript",
    "rust": "rust",

    "postgresql": null,
    "mongodb": null,

    "r": "r ("

};


// OPEN COMPILER

compilerButton.addEventListener("click", () => {
    compilerWindow.classList.toggle("active");
});


// CLOSE COMPILER

closeCompiler.addEventListener("click", () => {
    compilerWindow.classList.remove("active");
});


// LOAD LANGUAGES

async function loadLanguages() {

    try {

        const response = await fetch(`${API}/languages/`);

        if (!response.ok) {
            throw new Error("Could not load languages");
        }

        const languages = await response.json();

        languageSelect.innerHTML = "";

        // Add all available languages

        languages.forEach(language => {

            const option = document.createElement("option");

            option.value = language.id;
            option.textContent = language.name;

            languageSelect.appendChild(option);

        });


        // DETECT CURRENT WEBPAGE

        const pageName = window.location.pathname
            .split("/")
            .pop()
            .replace(".html", "")
            .toLowerCase();


        const targetLanguage = pageLanguageMap[pageName];


        // AUTOMATIC SELECTION

        if (targetLanguage === null) {

            resultBox.textContent =
                "This language needs a special execution environment.";

        }

        else if (targetLanguage) {

            const matchedLanguage = languages.find(language =>
                language.name.toLowerCase().startsWith(targetLanguage)
            );

            if (matchedLanguage) {

                languageSelect.value = matchedLanguage.id;

                resultBox.textContent =
                    "Automatically selected: " + matchedLanguage.name;

            }

            else {

                resultBox.textContent =
                    "This language is not supported by the compiler server.";

            }

        }

    }

    catch (error) {

        languageSelect.innerHTML =
            '<option value="">Languages unavailable</option>';

        resultBox.textContent =
            "Could not connect to the compiler server. Try again later.";

    }

}


// START LANGUAGE LOADING

loadLanguages();


// RUN PROGRAM

runButton.addEventListener("click", async () => {

    const sourceCode = codeInput.value;
    const languageId = languageSelect.value;
    const input = programInput.value;


    if (!sourceCode.trim()) {

        resultBox.textContent = "Please write some code first.";
        return;

    }


    if (!languageId || !Number.isInteger(Number(languageId))) {

        resultBox.textContent = "Please select a supported language.";
        return;

    }


    runButton.disabled = true;
    runButton.textContent = "Running...";

    resultBox.textContent = "Compiling your code...";


    try {

        // SUBMIT CODE

        const response = await fetch(
            `${API}/submissions/?base64_encoded=false&wait=false`,
            {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    source_code: sourceCode,
                    language_id: Number(languageId),
                    stdin: input

                })

            }
        );


        if (!response.ok) {

            throw new Error("Submission failed: " + response.status);

        }


        const submission = await response.json();


        if (!submission.token) {

            throw new Error("Compiler did not return a token.");

        }


        let result = null;


        // CHECK EXECUTION RESULT

        for (let i = 0; i < 30; i++) {

            await new Promise(resolve =>
                setTimeout(resolve, 1000)
            );


            const checkResponse = await fetch(
                `${API}/submissions/${submission.token}?base64_encoded=false`
            );


            if (!checkResponse.ok) {

                throw new Error("Could not get execution result.");

            }


            result = await checkResponse.json();


            if (result.status && result.status.id > 2) {

                break;

            }

        }


        // DISPLAY OUTPUT

        if (!result || !result.status || result.status.id <= 2) {

            resultBox.textContent =
                "Execution is taking too long. Please try again.";

        }

        else {

            resultBox.textContent =
                result.stdout ||
                result.compile_output ||
                result.stderr ||
                result.message ||
                result.status.description;

        }

    }


    catch (error) {

        resultBox.textContent =
            "Compiler error: " + error.message;

    }


    finally {

        runButton.disabled = false;
        runButton.textContent = "▶ Run Code";

    }

});

