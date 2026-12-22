const compilerHTML = `
<div class="old-compiler-widget">

    <button id="oldCompilerButton">
        ⌨ Online Compiler
    </button>

    <div id="oldCompilerWindow">

        <div class="old-compiler-header">
            <h3>⚡ Online Code Compiler</h3>
            <button id="oldCompilerClose">✕</button>
        </div>

        <div class="old-compiler-content">

            <p>Write and execute your code using JDoodle Online Compiler.</p>

            <div data-pym-src="https://www.jdoodle.com/embed/v1/f4aa703bbf35e14"></div>

            <script src="https://www.jdoodle.com/assets/jdoodle-pym.min.js"><\/script>

        </div>

    </div>
</div>
`;

document.body.insertAdjacentHTML("beforeend", compilerHTML);

const oldCompilerButton =
    document.getElementById("oldCompilerButton");

const oldCompilerWindow =
    document.getElementById("oldCompilerWindow");

const oldCompilerClose =
    document.getElementById("oldCompilerClose");

oldCompilerButton.addEventListener("click", () => {
    oldCompilerWindow.classList.toggle("active");
});

oldCompilerClose.addEventListener("click", () => {
    oldCompilerWindow.classList.remove("active");
});
