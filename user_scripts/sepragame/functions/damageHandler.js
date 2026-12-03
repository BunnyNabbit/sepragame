function damageHandler(vit, attacker, attack, damage) {
	if (vit.alive == true) {
		particleManager.emitParticle("bloodsmall", vit.position)
		if (vit.isBot == false) {
			vit.setHealth((vit.health += damage))
		} else {
			botManager.botController.damage(vit, damage)
		}

		if (randomIntFromInterval(1, 10) == 1 || damage >= 50) {
			soundbrick({
				url: `/sounds/pain/${vit.currentCreature.voice}/pain${randomIntFromInterval(1, 6)}.flac`,
				position: vit.position,
				isGlobal: false,
				minDistance: 35,
				maxDistance: 10,
			})
		}
		if (!vit.alive) {
			soundbrick({
				url: `/sounds/pain/${vit.currentCreature.voice}/pain${randomIntFromInterval(1, 6)}.flac`,
				position: vit.position,
				isGlobal: false,
				minDistance: 70,
				maxDistance: 10,
			})
			if (vit.isBot == false) {
				Game.messageAll(`\\c6${attack.killMessage.replace("(killer)", attacker.username).replace("(victim)", vit.username)}`)
				if (Game.serverSettings.discordEnabled)
					bot.channels.fetch(channel).then((guildChannel) => {
						guildChannel.send(`${attacker.currentCreature.discordEmoji} ${attacker.username} ${attack.discordEmoji} ${vit.currentCreature.discordEmoji} ${vit.username}`)
					})
			}
		}
	}
}

function randomIntFromInterval(min, max) {
	return Math.floor(Math.random() * (max - min + 1) + min)
}

module.exports = damageHandler
