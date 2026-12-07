

const nodemailer = require("nodemailer");


class EmailService {

    constructor() {

        this.transporter = nodemailer.createTransport({

            service: "gmail",

            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_APP_PASSWORD
            }

        });

    }


    async sendWelcomeEmail(clientData) {

        const {
            email,
            firstName,
            lastName,
            username,
            accountNumber,
            temporaryPassword,
            passkey
        } = clientData;


        await this.transporter.sendMail({

            from: `"STEPONE Banking" <${process.env.EMAIL_USER}>`,

            to: email,

            subject: "Welcome to STEPONE Banking",

            text: `
Welcome to STEPONE, ${firstName} ${lastName}.

Your banking profile has been created successfully.

Username: ${username}
Account Number: ${accountNumber}
Temporary Password: ${temporaryPassword}
Passkey: ${passkey}

Please keep this information private.

STEPONE Banking System
            `,

            html: `
                <div style="font-family: Arial, sans-serif; background:#f4f7fb; padding:40px;">

                    <div style="
                        max-width:600px;
                        margin:auto;
                        background:white;
                        border-radius:16px;
                        padding:32px;
                        border:1px solid #e2e7ee;
                    ">

                        <h1 style="color:#0b63f6; margin-bottom:4px;">
                            STEPONE
                        </h1>

                        <p style="color:#718096; margin-top:0;">
                            Banking Management System
                        </p>

                        <hr style="
                            border:none;
                            border-top:1px solid #e2e7ee;
                            margin:24px 0;
                        ">

                        <h2>
                            Welcome, ${firstName} ${lastName}
                        </h2>

                        <p>
                            Your STEPONE banking profile has been created successfully.
                        </p>

                        <div style="
                            background:#f6f8fb;
                            border-radius:12px;
                            padding:20px;
                            margin-top:24px;
                        ">

                            <p>
                                <strong>Username:</strong><br>
                                ${username}
                            </p>

                            <p>
                                <strong>Account Number:</strong><br>
                                ${accountNumber}
                            </p>

                            <p>
                                <strong>Temporary Password:</strong><br>
                                ${temporaryPassword}
                            </p>

                            <p>
                                <strong>Passkey:</strong><br>
                                ${passkey}
                            </p>

                        </div>

                        <p style="
                            color:#718096;
                            font-size:13px;
                            margin-top:24px;
                        ">
                            Keep these credentials private. This message contains
                            sensitive account information.
                        </p>

                    </div>

                </div>
            `

        });

    }

}


module.exports = EmailService;

