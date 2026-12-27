// class representing a player in the game
class Player {
    // assuming player_list[0] has role_list[0], player_list[1] has role_list[1], etc.
    constructor(player_list, role_list, id) {
        this.playerid = id;
        this.player_name = player_list[id];
        this.original_role = role_list[id];
        this.current_role = role_list[id];
    }
}

// class representing a role card
class Role {
    name = "";
    article = "a"; // default
    affiliation = "";
    quote = "";
    action_performed = false;
    
    // helpers
    get pretty_name() {
        return `${this.article} <u>${this.name}</u>`;
    }
    convert2obj(arr, player_data, center_data) { // get Player or Role objects from an action_data object
        if (arr.length === 0) { return; }

        const item_indexes = arr.map(id => id.split("_")[1]);

        if (arr[0][0] === "c") { // "card"
            return item_indexes.map(i => center_data[i]);
        } else { // "player"
            return item_indexes.map(i => player_data[i]);
        }
    }
    
    // function templates
    action_choice(player, player_data, center_data) {
        let action_body = [];
        return action_body;
    }
    action_result(player, player_data, center_data, action_data) {
        let action_body = [];
        return action_body;
    }
}

class Villager extends Role {
    name = "Villager";
    affiliation = "Villager";
    quote = "Who? What? When? Where? Why? How? Which?";
}

class Werewolf extends Role {
    name = "Werewolf";
    affiliation = "Werewolf";
    quote = "A wolf doesn't concern himself with the opinions of sheep.";

    viewed_card = null;

    action_choice(player, player_data, center_data) {
        const other_werewolves = player_data.filter(p => p !== player && p.original_role.name === "Werewolf");

        let action_body = [];
        if (other_werewolves.length === 0) {
            if (this.action_performed) {
                action_body = [
                    `There are no other <u>Werewolves</u>. You know that ${this.viewed_card.pretty_name} was absent at the start of the game.`
                ]
            } else {
                // allow viewing of 1 center card
                action_body = [
                    "There are no other <u>Werewolves</u>. Select one of the unused role cards to view...",
                    "$c11"
                ]
            }
        } else {
            action_body = [
                `Awakening in the night, you discover that ${other_werewolves[0].player_name} has also transformed into a <u>Werewolf</u>.`
            ]
        }
        return action_body;
    }

    action_result(player, player_data, center_data, action_data) {
        this.action_performed = true;
        this.viewed_card = this.convert2obj(action_data.c11, player_data, center_data)[0];
        let action_body = [
            `Viewing the center cards, you now know that ${this.viewed_card.pretty_name} is not in the game.`
        ];
        return action_body;
    }
}

class Seer extends Role {
    name = "Seer";
    affiliation = "Villager";
    quote = "Eye has not seen...";

    viewed_player = null;
    viewed_centers = [];

    action_choice(player, player_data, center_data) {
        let action_body = [];
        if (this.action_performed) {
            if (this.viewed_player !== null) {
                action_body = [
                    `Gazing into the past, you recall that ${this.viewed_player.player_name} was ${this.viewed_player.original_role.pretty_name}.`
                ];
            } else if (this.viewed_centers !== null) {
                action_body = [
                    `Gazing into the past, you recall that ${this.viewed_centers[0].pretty_name} and ${this.viewed_centers[1].pretty_name} were absent at the start of the game.`
                ];
            }
        } else {
            action_body = [
                "EITHER: Choose a player to learn their role...",
                "$p11",
                "OR: Select two of the unused role cards to view...",
                "$c22"
            ];
        }
        return action_body;
    }

    action_result(player, player_data, center_data, action_data) {
        this.action_performed = true;
        let action_body = [];

        if (action_data.p11 !== null) {
            this.viewed_player = this.convert2obj(action_data.p11, player_data, center_data)[0];
            action_body = [
                `You recieve a vision... showing you that ${this.viewed_player.player_name} is ${this.viewed_player.original_role.pretty_name}. Interesting...`
            ];
        } else if (action_data.c22 !== null) {
            this.viewed_centers = this.convert2obj(action_data.c22, player_data, center_data);
            action_body = [
                `You recieve a vision... revealing that ${this.viewed_centers[0].pretty_name} and ${this.viewed_centers[1].pretty_name} are not in the game. Hope that helped...`
            ];
        }
        return action_body;
    }
}