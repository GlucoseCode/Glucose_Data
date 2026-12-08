<?php
/**
 * Plugin Name: GlucoseCode CGM-Dashboard
 * Description: Wertet einen LibreView-CSV-Export direkt im Browser aus. Shortcode: [glucose_dashboard]
 * Version: 1.1.0
 * Author: GlucoseCode.de
 */
if (!defined('ABSPATH')) exit;

add_shortcode('glucose_dashboard', function () {
    $url = plugin_dir_url(__FILE__);
    wp_enqueue_style('gcd', $url . 'dashboard.css', array(), '1.1.0');
    wp_enqueue_script('gcd', $url . 'dashboard.js', array(), '1.1.0', true);
    return '<div class="gcd">
<p>Wähle deinen LibreView-Export (CSV). Die Datei wird nur in deinem Browser gelesen und nicht hochgeladen.</p>
<p><label>CSV-Datei <input type="file" class="gcd-file" accept=".csv,text/csv"></label>
<label>Zeitraum <select class="gcd-days"><option value="14">14 Tage</option><option value="30">30 Tage</option><option value="90">90 Tage</option></select></label></p>
<div class="gcd-out" aria-live="polite"></div>
<p class="gcd-note">Zielwerte: Battelino et al., Diabetes Care 2019 (Erwachsene mit Typ-1- oder Typ-2-Diabetes; in der Schwangerschaft und bei hohem Risiko gelten andere). GMI: Bergenstal et al., Diabetes Care 2018. Kein Medizinprodukt, keine Therapieempfehlung.</p>
</div>';
});
