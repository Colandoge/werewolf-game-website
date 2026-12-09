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
    
    get pretty_name() {
        return `${this.article} <u>${this.name}</u>`;
    }

    action_choice(player, player_data, center_data) {
        let action_body = [];
        return action_body;
    }
    action_result(player, player_data, center_data, action_result) {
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

    action_choice(player, player_data) {
        const other_werewolves = player_data.filter(p => p !== player && p.original_role.name === "Werewolf");

        let action_body = [];
        if (other_werewolves.length === 0) {
            if (this.action_performed) {
                action_body = [
                    `There are no other <u>Werewolves</u>. You know that ${this``.viewed_card.pretty_name} was absent at the start of the game.`
                ]
            } else {
                // allow viewing of 1 center card
                action_body = [
                    "There are no other <u>Werewolves</u>. Select one of the unused role cards to view...",
                    "$c1"
                ]
            }
        } else {
            action_body = [
                `The other <u>Werewolf</u> in this game is ${other_werewolves[0].player_name}.`
            ]
        }
        return action_body;
    }

    action_result(player, player_data, action_result) {
        this.viewed_card = action_result.c1;
        let action_body = [
            `Viewing the center cards, you now know that ${this.viewed_card.pretty_name} was absent at the start of the game.`
        ];
        return action_body;
    }
}