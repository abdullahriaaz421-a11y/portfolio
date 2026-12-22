(function($) {

	"use strict";

	/* ----------------------------------------------------------- */
	/*  FUNCTION TO STOP LOCAL AND YOUTUBE VIDEOS IN SLIDESHOW
    /* ----------------------------------------------------------- */

	function stop_videos() {
		var video = document.getElementById("video");
		if (video && video.paused !== true && video.ended !== true) {
			video.pause();
		}
		var yt = $('.youtube-video')[0];
		if (yt && yt.contentWindow) {
			yt.contentWindow.postMessage('{"event":"command","func":"' + 'pauseVideo' + '","args":""}', '*');
		}
	}

	$(document).ready(function() {

		/* ----------------------------------------------------------- */
		/*  STOP VIDEOS
        /* ----------------------------------------------------------- */

		$('.slideshow nav span').on('click', function () {
			stop_videos();
		});

		/* ----------------------------------------------------------- */
		/*  FIX REVEALATOR ISSUE AFTER PAGE LOADED
        /* ----------------------------------------------------------- */

		$(".revealator-delay1").addClass('no-transform');

		/* ----------------------------------------------------------- */
		/*  PORTFOLIO GALLERY
        /* ----------------------------------------------------------- */

		if ($('.grid').length) {
			window.portfolioGallery = new CBPGridGallery( document.getElementById( 'grid-gallery' ) );

			/* Project filters */
			$(".filter-link").on("click", function( e ) {
				e.preventDefault();
				var $link = $(this);
				if (window.portfolioGallery) {
					$(".filter-link").removeClass("active");
					$link.addClass("active");
					window.portfolioGallery.setFilter( $link.data("filter") );
				}
			});
		}

		/* ----------------------------------------------------------- */
		/*  BUTTONS ANIMATION
        /* ----------------------------------------------------------- */
		function checkSize() {
			if ($( document ).width() > 992) {
				var btn_hover = "";
				$(".btn").each(function() {
					var btn_text = $(this).text();
					$(this).addClass(btn_hover).empty().append("<span data-hover='" + btn_text + "'>" + btn_text + "</span>");
				});
			}
		}
		checkSize();
		window.addEventListener('resize', function () {
			checkSize();
		});

		/* ----------------------------------------------------------- */
		/*  HIDE HEADER WHEN PORTFOLIO SLIDESHOW OPENED
        /* ----------------------------------------------------------- */

		$(".grid figure").on('click', function() {
			$("#navbar-collapse-toggle").addClass('hide-header');
		});

		/* ----------------------------------------------------------- */
		/*  SHOW HEADER WHEN PORTFOLIO SLIDESHOW CLOSED
        /* ----------------------------------------------------------- */

		$(".nav-close").on('click', function() {
			$("#navbar-collapse-toggle").removeClass('hide-header');
		});
		$(".nav-prev").on('click', function() {
			if ($('.slideshow ul li:first-child').hasClass('current')) {
				$("#navbar-collapse-toggle").removeClass('hide-header');
			}
		});
		$(".nav-next").on('click', function() {
			if ($('.slideshow ul li:last-child').hasClass('current')) {
				$("#navbar-collapse-toggle").removeClass('hide-header');
			}
		});

		/* ----------------------------------------------------------- */
		/*  PORTFOLIO DIRECTION AWARE HOVER EFFECT
        /* ----------------------------------------------------------- */

		var item = $(".grid li figure");
		var elementsLength = item.length;
		for (var i = 0; i < elementsLength; i++) {
			$(item[i]).hoverdir();
		}

		/* ----------------------------------------------------------- */
		/*  CONTACT FORM — mailto fallback
        /* This static site has no backend mail service, so submitting
        /* opens the visitor's email client with the message pre-filled.
        /* It never claims the message was "sent" on the site's behalf.
        /* ----------------------------------------------------------- */

		$(".contactform").on("submit", function(e) {
			e.preventDefault();

			var form = $(this);
			var to = (form.attr("data-mailto") || "").trim();
			if (!to) {
				$(".contactform .output_message").removeClass("success").addClass("error").text("No recipient address is configured for this form.");
				return;
			}

			var $msg = $(".contactform").find(".output_message");
			var subject = encodeURIComponent( form.find("input[name='subject']").val() || "Portfolio contact form");
			var lines = [
				"Name: " + (form.find("input[name='name']").val() || "").trim(),
				"Email: " + (form.find("input[name='email']").val() || "").trim(),
				"",
				(form.find("textarea[name='message']").val() || "").trim()
			];
			var body = encodeURIComponent( lines.join("\n") );

			window.location.href = "mailto:" + to + "?subject=" + subject + "&body=" + body;

			$msg.removeClass("error").addClass("success").text(
				"Your email client should open with the message pre-filled. No message is sent from this website."
			);
		});

	});

	$(document).keyup(function(e) {

		/* ----------------------------------------------------------- */
		/*  KEYBOARD NAVIGATION IN PORTFOLIO SLIDESHOW
        /* ----------------------------------------------------------- */
		if (e.keyCode === 27) {
			stop_videos();
			$('.close-content').click();
			$("#navbar-collapse-toggle").removeClass('hide-header');
		}
		if ((e.keyCode === 37) || (e.keyCode === 39)) {
			stop_videos();
		}
	});


})(jQuery);
