const display = document.getElementById("display");
const preview = document.getElementById("preview");
const historyList = document.getElementById("historyList");

let memory = 0;
let isDegree = true;

// Load history
window.onload = () => {
    const saved = JSON.parse(localStorage.getItem("calcHistory")) || [];
    saved.forEach(item => addToHistory(item));
};

function appendValue(val) {
    let start = display.selectionStart;
    let end = display.selectionEnd;

    if (val === "(") {
        display.value = display.value.slice(0,start) + "()" + display.value.slice(end);
        display.selectionStart = display.selectionEnd = start + 1;
    } else {
        display.value = display.value.slice(0,start) + val + display.value.slice(end);
        display.selectionStart = display.selectionEnd = start + val.length;
    }

    updatePreview();
}

function appendFunction(func) {
    appendValue(func + "(");
}

function deleteAtCursor() {
    let start = display.selectionStart;
    let end = display.selectionEnd;

    if(start===end && start>0){
        display.value = display.value.slice(0,start-1)+display.value.slice(end);
        display.selectionStart = display.selectionEnd = start-1;
    } else {
        display.value = display.value.slice(0,start)+display.value.slice(end);
        display.selectionStart = display.selectionEnd = start;
    }
    updatePreview();
}

function clearDisplay(){
    display.value="";
    preview.textContent="";
    display.classList.remove("error");
}

function factorial(n){
    if(n<0) return NaN;
    if(n===0) return 1;
    return n*factorial(n-1);
}

function toggleMode(){
    isDegree=!isDegree;
    document.getElementById("mode").textContent=isDegree?"DEG":"RAD";
}

function processExpression(expr){
    expr=expr.replace(/(\d+)!/g,(m,v)=>factorial(parseInt(v)));
    expr=expr.replace(/(\d+)%/g,(m,v)=>parseFloat(v)/100);
    expr=expr.replace(/\^/g,"**");

    expr=expr.replace(/sin\((.*?)\)/g,(m,v)=>Math.sin(isDegree?toRad(eval(v)):eval(v)));
    expr=expr.replace(/cos\((.*?)\)/g,(m,v)=>Math.cos(isDegree?toRad(eval(v)):eval(v)));
    expr=expr.replace(/tan\((.*?)\)/g,(m,v)=>Math.tan(isDegree?toRad(eval(v)):eval(v)));
    expr=expr.replace(/sqrt\((.*?)\)/g,(m,v)=>Math.sqrt(eval(v)));
    expr=expr.replace(/log\((.*?)\)/g,(m,v)=>Math.log10(eval(v)));

    return expr;
}

function calculate(){
    try{
        let expr=processExpression(display.value);
        let result=Function('"use strict"; return ('+expr+')')();
        addToHistory(display.value+" = "+result);
        display.value=result;
        preview.textContent="";
        display.classList.remove("error");
    }catch{
        display.classList.add("error");
        display.value="Error";
    }
}

function updatePreview(){
    try{
        if(display.value.trim()===""){preview.textContent="";return;}
        let expr=processExpression(display.value);
        let result=Function('"use strict"; return ('+expr+')')();
        preview.textContent="= "+result;
    }catch{preview.textContent="";}
}

function toRad(val){return val*(Math.PI/180);}

function addToHistory(entry){
    let li=document.createElement("li");
    li.textContent=entry;
    historyList.prepend(li);

    let history=JSON.parse(localStorage.getItem("calcHistory"))||[];
    history.unshift(entry);
    localStorage.setItem("calcHistory",JSON.stringify(history.slice(0,20)));
}

function memoryAdd(){memory+=Number(display.value)||0;}
function memorySubtract(){memory-=Number(display.value)||0;}
function memoryRecall(){display.value=memory;}
function memoryClear(){memory=0;}

document.addEventListener("keydown",function(e){
    if(!isNaN(e.key)||"+-*/().^%!".includes(e.key)){
        appendValue(e.key); e.preventDefault();
    }else if(e.key==="Enter"){calculate(); e.preventDefault();}
    else if(e.key==="Backspace"){deleteAtCursor(); e.preventDefault();}
    else if(e.key==="Escape"){clearDisplay();}
});

display.addEventListener("input",updatePreview);