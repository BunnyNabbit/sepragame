const assert = require("node:assert/strict")
world.fruit = []

class BaseFruit {
	name = "Base Fruit"
	static pulsePattern = ["#3399FF", "#6699ff"]
	/**/
	static spawnFruit(position) {
		let brick = reuseHandler.reuseBrick()
		if (brick == -1) return
		return new this(position, brick)
	}

	constructor(position, brick) {
		// Create brick
		position = new Vector3(position.x, position.y, position.z)
		this.brick = brick
		world.fruit.push(this)
		this.brick.setColor(this.constructor.pulsePattern[0])
		this.brick.setScale(new Vector3(1, 1, 1))
		this.brick.setOutline(true)
		this.brick.forceSetPosition(position)

		this.heldBy = null
		this.health = 10
		this.energy = 43
		this.stamina = 25
		this.persistent = false

		let time = 0
		this.loop = setInterval(() => {
			// Pulsing
			time++
			this.brick.setColor(this.constructor.pulsePattern[time % 2])
			if (!this.heldBy) {
				let messagePlayer = Game.players.find((player) => Game.pointDistance3D(player.position, this.brick.position) < 10)
				if (messagePlayer) {
					if (messagePlayer.mobile) {
						messagePlayer.centerPrint(`\\c4Press "SLASH" to grab this ${this.name}`, 2)
					} else messagePlayer.centerPrint(`\\c4Press "E" to grab this ${this.name}`, 2)
				}
			}
		}, 1000)
	}

	applyEffect() {
		assert(this.heldBy, "Fruit should be held by a creature.")
	}
	/** Consume the fruit with the {@link heldBy|creature} holding it. */
	eat() {
		assert(this.heldBy, "Fruit should be held by a creature.")
		this.applyEffect()
		soundbrick({
			url: `/sounds/eat/bodyexplode.flac`,
			isGlobal: false,
			position: this.heldBy.position,
		})

		const creature = this.heldBy
		for (let index = 0; index < 5; index++) {
			let color = this.brick.color
			setTimeout(() => {
				let drippyPosition = new Vector3()
				drippyPosition.x = creature.position.x + creature.currentCreature.characterModelOffsets.mouth.x * Math.sin(creature.rotation.z / debug)
				drippyPosition.y = creature.position.y - +creature.currentCreature.characterModelOffsets.mouth.x * Math.cos(creature.rotation.z / debug)
				drippyPosition.z = creature.position.z + creature.currentCreature.characterModelOffsets.mouth.y - 0.8
				particleManager.emitParticle("drippy", {
					position: drippyPosition,
					color: color,
					directionalForce: 0,
					direction: 0,
					expire: 200,
				})
			}, 800 * index)
		}

		soundbrick({
			url: `/sounds/eat/${randomIntFromInterval(1, 4)}.flac`,
			isGlobal: false,
			position: this.heldBy.position,
		})
		this.drop(this.heldBy, false)
		this.remove()
	}

	drop(creature, fruit) {
		// Player or Bot
		if (fruit === undefined) fruit = true

		if (fruit)
			soundbrick({
				url: `/sounds/fruit/drop.mp3`,
				isGlobal: false,
				position: creature.position,
			})

		this.heldBy = null
		creature.holdingObject = null
	}

	hold(creature) {
		// Player or Bot
		if (!creature.holdingObject || !this.heldBy) {
			soundbrick({
				url: `/sounds/fruit/grab.mp3`,
				isGlobal: false,
				position: creature.position,
			})

			if (!creature.isBot) {
				if (creature.mobile) {
					creature.centerPrint(`\\c4Press "SLASH" to eat this ${this.name}`, 2)
				} else creature.centerPrint(`\\c4Press "E" to eat this ${this.name} or "Q" to drop it`, 2)
			}
			creature.holdingObject = this
			this.heldBy = creature
		}
	}

	remove() {
		if (this.heldBy) this.heldBy.holdingObject = null
		delete this.heldBy // Fruit is a brick from reuseHandler so clean it up before returning it back

		const index = world.fruit.indexOf(this)

		if (index !== -1) world.fruit.splice(index, 1)

		reuseHandler.deleteBrick(this.brick)
		clearInterval(this.loop)
	}
}

class PowerFruit extends BaseFruit {
	name = "Power Fruit"
	static pulsePattern = ["#3399FF", "#6699ff"]
	/**/
	eat() {
		super.eat()
	}

	applyEffect() {
		super.applyEffect()
		this.heldBy.centerPrint(`\\c5+ ${this.energy}% Energy`, 1)
		this.heldBy.setHealth(this.health + this.heldBy.health)
		this.heldBy.changeEnergy(this.energy)
		this.heldBy.changeStamina(this.stamina)
	}
}

class UnstableFruit extends PowerFruit {
	name = "Unstable Fruit"
	static pulsePattern = ["#ff4dff", "#ffb3ff"]
	/**/
	applyEffect() {
		super.applyEffect()
		this.heldBy.centerPrint(`Unstable energy!`, 4)
		this.heldBy.changeEnergy(30)
		let currentHealth = this.heldBy.health
		const creature = this.heldBy // assigned since heldBy will be nulled on Fruit#eat.
		for (let index = 0; index < 4; index++) {
			setTimeout(() => {
				creature.changeEnergy(100)
				soundbrick({
					url: `/sounds/ready.flac`,
					isGlobal: false,
					position: creature.position,
				})
			}, 1000 * index)
		}
		for (let index = 0; index < 400; index++) {
			setTimeout(() => {
				let newHealth = creature.health * 0.9
				if (newHealth > 1) creature.setHealth(newHealth)
			}, 10 * index)
		}
		setTimeout(() => {
			creature.setHealth(currentHealth)
		}, 5000)

		creature.changeStamina(400)
	}
}

function randomIntFromInterval(min, max) {
	return Math.floor(Math.random() * (max - min + 1) + min)
}

module.exports = {
	BaseFruit,
	UnstableFruit,
	PowerFruit,
}
