require('dotenv').config();

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const readline = require('readline');
const User = require('../schema/User');

function ask(question) {
    return new Promise((resolve) => {
        const prompt = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
        prompt.question(question, (answer) => {
            prompt.close();
            resolve(answer.trim());
        });
    });
}

function askHidden(question) {
    if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
        return Promise.reject(new Error('Run this command from an interactive terminal to enter the admin password securely.'));
    }

    return new Promise((resolve, reject) => {
        const { stdin, stdout } = process;
        let value = '';
        stdout.write(question);
        stdin.setRawMode(true);
        stdin.resume();

        const finish = (error) => {
            stdin.setRawMode(false);
            stdin.pause();
            stdin.removeListener('data', onData);
            stdout.write('\n');
            if (error) {
                reject(error);
            } else {
                resolve(value);
            }
        };

        const onData = (input) => {
            for (const character of input.toString('utf8')) {
                if (character === '\u0003') {
                    return finish(new Error('Admin creation cancelled.'));
                }
                if (character === '\r' || character === '\n') {
                    return finish();
                }
                if (character === '\u0008' || character === '\u007f') {
                    if (value.length) {
                        value = value.slice(0, -1);
                        stdout.write('\b \b');
                    }
                } else {
                    value += character;
                    stdout.write('*');
                }
            }
        };

        stdin.on('data', onData);
    });
}

async function createAdmin() {
    if (!process.env.MONGO_URI) {
        throw new Error('Required environment variable MONGO_URI is not set.');
    }

    const fullName = await ask('Admin full name: ');
    const email = (await ask('Admin email: ')).toLowerCase();
    const phone = await ask('Admin phone: ');
    const password = await askHidden('Admin password (input hidden): ');

    if (!fullName || fullName.length > 100) {
        throw new Error('Enter a full name of no more than 100 characters.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
        throw new Error('Enter a valid email address.');
    }
    if (!/^[0-9+().\-\s]{7,20}$/.test(phone)) {
        throw new Error('Enter a valid phone number.');
    }
    if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
        throw new Error('Admin password must be at least 8 characters and no more than 72 UTF-8 bytes.');
    }

    await mongoose.connect(process.env.MONGO_URI);
    if (await User.exists({ email })) {
        throw new Error('An account with this email already exists.');
    }

    await User.create({
        fullName,
        email,
        phone,
        passwordHash: await bcrypt.hash(password, 12),
        role: 'admin'
    });
    console.log(`Admin account created for ${email}.`);
}

createAdmin()
    .catch((error) => {
        console.error(`Admin account creation failed: ${error.message}`);
        process.exitCode = 1;
    })
    .finally(async () => {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    });
