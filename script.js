// Fisher-Yates shuffle
function array_shuffle(list) {
    let current_index = list.length;
    while (current_index > 0) {
        let random_index = Math.floor(Math.random() * current_index);
        current_index--;

        [list[current_index], list[random_index]] = [list[random_index], list[current_index]];
    }
}

document.addEventListener('DOMContentLoaded', (event) => {
    init();
});

const role_data = [ // Array of all Roles in the game
    new Villager,
    new Villager,
    new Seer,
    new Seer,
    new Werewolf,
    new Werewolf
];
// add id field
let i = 0;
role_data.forEach(role => role.id = i++);
console.log(role_data);

const player_list = []; // Array of players' names (strings)
const player_data = []; // Array of Player objects
const center_data = []; // Array of Role objects (always length 3)

let action_data = {}; // Object holding the last role's action

let current_playerid = 0;
let current_roleid = -1;

let screen = "";

async function init() {
    document.getElementById("setup_form").addEventListener("submit", begin_game);
    document.getElementById("standard_turn_form").addEventListener("submit", end_turn);
    document.getElementById("action_result_form").addEventListener("submit", end_turn);

    show_screen("game_setup");
}

function show_screen(scr) {
    screen = scr;
    screens = document.querySelectorAll(".screen");
    screens.forEach(element => {
        element.classList.add("hidden");
    });
    document.getElementById(screen).classList.remove("hidden");

    if (screen === "game_setup") {
        setup_game();
    } else if (screen === "next_player") {
        get_next_player();
    } else if (screen === "action_result") {
        show_action_result();
    }
}

// SCREENS

function setup_game() {
    // load roles
    const button_grid = document.getElementById("role_select");
    const orig_button = button_grid.children[0];

    for (const role of role_data) {
        const button = orig_button.cloneNode();
        button.textContent = role.name;
        button.id = `role${role.id}`;
        // button.onclick = count_selected;
        button_grid.appendChild(button);
    }
    orig_button.remove();

    let required_n_roles = 6;
    // update card count dynamically
    document.getElementById("player_names").addEventListener("input", event => {
        let text = document.getElementById("player_names").value;
        let n_lines = text.split('\n').length;
        required_n_roles = n_lines;

        document.getElementById("role_select").setAttribute("selections", required_n_roles);
        document.getElementById("role_select").validate_input();
        document.getElementById("n_roles").textContent = required_n_roles;
    })
}

function begin_game(event) {
    event.preventDefault();

    const role_grid = document.getElementById("role_select");
    role_grid.classList.add("hidden"); // hide role_grid so it is not detected by later code

    player_list.push(...document.getElementById("player_names").value.split('\n'));

    // randomise the roles
    let role_list = [];
    for (const button of role_grid.children) {
        if (button.classList.contains("selected")) {
            const role_no = parseInt(button.id.slice(4));
            role_list.push(role_data[role_no]);
        }
    }
    array_shuffle(role_list)

    // build player_data and center_data
    
    for (let i = 0; i < player_list.length; i++) {
        player_data.push(new Player(player_list, role_list, i));
    }
    console.log(player_data);

    for (let i = role_list.length - 3; i < role_list.length; i++) {
        center_data.push(role_list[i]);
    }
    console.log(center_data);

    // initialise player_select_template
    const player_grid = document.getElementById("player_select_template");
    const orig_player_button = player_grid.children[0];

    for (const player of player_data) {
        const button = orig_player_button.cloneNode();
        button.textContent = player.player_name;
        button.id = `player_${player.playerid}`;
        player_grid.appendChild(button);
    }
    orig_player_button.remove();

    show_screen("next_player");
}

function get_next_player() {
    document.getElementById("next_player_name").textContent = `${player_list[current_playerid]}'s turn`;
}

function start_turn() {
    const player = player_data[current_playerid];

    document.getElementById("header").innerHTML = `You are ${player.original_role.pretty_name}`;
    document.getElementById("quote").textContent = player.original_role.quote;
    
    const end_turn_button = document.getElementById("end_turn");

    // get action_options and build the action form

    const action_options = player.original_role.action_choice(player, player_data, center_data);
    console.log(action_options);

    for (line of action_options) {
        if (line[0] === "$") { // insert input field
            /* input field code format:
            char 0 = "$"
            char 1 = "p" for player, "c" for character
            char 2 = minSelections
            char 3 = maxSelections
            rest of string = name of input field
            */
            // as soon as an input field exists, disable end turn button by default and change it to "Confirm" button
            const end_turn_button = document.getElementById("end_turn");
            end_turn_button.disabled = true;
            end_turn_button.value = "Confirm";


            let grid;
            if (line[1] === "p") {
                grid = document.getElementById("player_select_template").cloneNode(true);
            } else if (line[1] === "c") {
                grid = document.getElementById("center_select_template").cloneNode(true);
            } else if (line[1] === "n") {
                grid = document.getElementById("do_nothing_template").cloneNode(true);
            }
            grid.classList.remove("hidden"); // unhide
            grid.classList.add("temp"); // make temporary
            grid.id = `${line.slice(1)}$grid`; // remove "$" from id
            // rename child IDs
            Array.from(grid.children).forEach(child => child.id = `${line.slice(1)}$${child.id}`);
            // set expected number of selections
            if (line[2] == "0") {
                grid.removeAttribute("minSelections");
            } else {
                grid.setAttribute("minSelections", line[2]);
            }
            if (line[3] == "0") {
                grid.removeAttribute("maxSelections");
            } else {
                grid.setAttribute("maxSelections", line[3]);
            }
            end_turn_button.before(grid);
                
        } else { // insert text
            const p = document.createElement("p"); // build simple p element
            p.classList.add("text_field");
            p.classList.add("temp"); // make temporary
            p.innerHTML = line;
            end_turn_button.before(p);
        }
    }

    show_screen("standard_turn_screen");
}

function show_action_result() {
    const player = player_data[current_playerid];

    document.getElementById("header_2").innerHTML = `You are ${player.original_role.pretty_name}`;
    document.getElementById("quote_2").textContent = player.original_role.quote;

    const end_turn_button = document.getElementById("end_turn_2");

    const action_result = player.original_role.action_result(player, player_data, center_data, action_data);
    console.log(action_result);

    for (line of action_result) {
        const p = document.createElement("p"); // build simple p element
        p.classList.add("text_field");
        p.classList.add("temp"); // make temporary
        p.innerHTML = line;
        end_turn_button.before(p);
    }
}

function end_turn(event) {
    event.preventDefault();

    action_data = {};
    // check if the current form contains inputs and extract the selections into action_data
    const form_inputs = document.querySelectorAll(".button_grid:not(.hidden)");
    if (form_inputs.length > 0) {
        for (const grid of form_inputs) {
            const selected_buttons = Array.from(grid.children).filter(button => button.classList.contains("selected"))
            action_data[grid.id.split("$")[0]] = selected_buttons.map(button => button.id);
        }
    }
    console.log(action_data);

    // remove all temporary elements
    const temp_elements = document.getElementsByClassName("temp");
    Array.from(temp_elements).forEach(el => el.remove());
    // restore and reenable end turn button
    const end_turn_button = document.getElementById("end_turn");
    end_turn_button.disabled = false;
    end_turn_button.value = "End Turn";

    if (form_inputs.length > 0) {
        // show additional screen with action results
        show_screen("action_result");
    } else {
        // go to next player
        current_playerid = (current_playerid + 1) % player_data.length;
        show_screen("next_player");
    }
}

// Toggle button class
class ToggleButton extends HTMLButtonElement {
    constructor() {
        super();
        this.addEventListener("click", () => {
            // radio mode
            if (this.parentElement.getAttribute("maxSelections") == 1) {
                // deselect siblings
                const siblings = Array.from(this.parentNode.children)
                    .filter(child => child !== this);
                siblings.forEach(element => element.classList.remove("selected"));
            }

            this.classList.toggle("selected");

            this.parentElement.validate_input();
        });
    }
}

// Button grid class (div holding ToggleButton elements)
class ButtonGrid extends HTMLDivElement {
    constructor() {
        super();
    }

    get min_selections() {
        return this.getAttribute("minSelections");
    }

    get max_selections() {
        return this.getAttribute("maxSelections");
    }
    
    validate_input() {
        // console.log("triggered")
        // Attribute "minSelections" and "maxSelections" specify the required number of pressed buttons

        let count = 0;
        for (const button of this.children) {
            if (button.classList.contains("selected")) {
                count++;
            }
        }
        // set "active" flag
        if (count > 0) {
            this.setAttribute("active", "");
        } else {
            this.removeAttribute("active");
        }
        // set "valid" flag
        if ((this.min_selections === null || this.min_selections <= count) 
         && (this.max_selections === null || this.max_selections >= count)) {
            this.setAttribute("valid", "");
        } else {
            this.removeAttribute("valid");
        }

        // Update the parent form's submit button by checking all visible grids in the form - only one grid can have an input at a time
        const grids = this.parentElement.querySelectorAll('[is="button-grid"]:not(.hidden)');
        // console.log(grids);
        let n_active_grids = 0;
        let n_valid_grids = 0;
        for (const g of grids) {
            if (g.hasAttribute("active")) {
                n_active_grids += 1;
            }
            if (g.hasAttribute("valid")) {
                n_valid_grids += 1;
            }
        }
        this.parentElement.querySelector('[type="submit"]').disabled = !(n_active_grids === 1 && n_valid_grids === 1);
    }
}

customElements.define("toggle-button", ToggleButton, { extends: "button" });
customElements.define("button-grid", ButtonGrid, { extends: "div" });