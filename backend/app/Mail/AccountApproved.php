<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AccountApproved extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $hotelName,
        public string $email,
        public string $password,
        public string $ownerName,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Your HotelOS Account Has Been Approved');
    }

    public function content(): Content
    {
        return new Content(view: 'emails.account_approved');
    }
}
